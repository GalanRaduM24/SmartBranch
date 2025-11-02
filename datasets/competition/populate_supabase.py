import json
import psycopg2
from psycopg2.extras import execute_values
from dotenv import load_dotenv
import os

# Load environment variables
load_dotenv()

# Database connection details
DB_CONFIG = {
    'host': os.getenv('SUPABASE_DB_HOST', 'aws-0-eu-west-1.pooler.supabase.com'),
    'port': os.getenv('SUPABASE_DB_PORT', '5432'),
    'database': os.getenv('SUPABASE_DB_NAME', 'postgres'),
    'user': os.getenv('SUPABASE_DB_USER'),
    'password': os.getenv('SUPABASE_DB_PASSWORD')
}

def connect_db():
    """Create database connection"""
    try:
        conn = psycopg2.connect(**DB_CONFIG)
        return conn
    except Exception as e:
        print(f"❌ Error connecting to database: {e}")
        return None

def add_type_column(conn):
    """Add type column to competitors table if it doesn't exist"""
    try:
        cur = conn.cursor()
        
        # Add type column directly
        cur.execute("""
            ALTER TABLE competitors 
            ADD COLUMN IF NOT EXISTS type VARCHAR(20) DEFAULT 'branch';
        """)
        
        # Add index
        cur.execute("""
            CREATE INDEX IF NOT EXISTS idx_competitors_type ON competitors(type);
        """)
        
        conn.commit()
        cur.close()
        print("✅ Added 'type' column to competitors table")
        return True
    except Exception as e:
        print(f"⚠️  Type column might already exist or error: {e}")
        conn.rollback()
        return True  # Continue anyway

def clear_existing_data(conn):
    """Clear existing competition data"""
    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM competitors")
        deleted = cur.rowcount
        conn.commit()
        cur.close()
        print(f"🗑️  Cleared {deleted} existing competitor records")
        return True
    except Exception as e:
        print(f"❌ Error clearing data: {e}")
        conn.rollback()
        return False

def load_branches(conn):
    """Load competition branches from JSON"""
    try:
        with open('competition_flat.json', 'r', encoding='utf-8') as f:
            branches = json.load(f)
        
        # Filter out entries with invalid coordinates
        valid_branches = [
            b for b in branches 
            if b.get('latitude') and b.get('longitude') 
            and b['latitude'] != 0 and b['longitude'] != 0
        ]
        
        print(f"📊 Found {len(branches)} branches, {len(valid_branches)} with valid coordinates")
        
        # Prepare data for insertion
        data = [
            (
                b.get('bank_name', ''),
                b.get('name', ''),
                b.get('address', ''),
                float(b['latitude']),
                float(b['longitude']),
                'branch'
            )
            for b in valid_branches
        ]
        
        # Insert data
        cur = conn.cursor()
        execute_values(
            cur,
            """
            INSERT INTO competitors (bank_name, name, address, latitude, longitude, type)
            VALUES %s
            """,
            data
        )
        
        conn.commit()
        cur.close()
        print(f"✅ Inserted {len(data)} competition branches")
        return len(data)
        
    except Exception as e:
        print(f"❌ Error loading branches: {e}")
        conn.rollback()
        return 0

def load_atms(conn):
    """Load competition ATMs from JSON"""
    try:
        with open('competition_atms_flat.json', 'r', encoding='utf-8') as f:
            atms = json.load(f)
        
        # Filter out entries with invalid coordinates
        valid_atms = [
            a for a in atms 
            if a.get('latitude') and a.get('longitude') 
            and a['latitude'] != 0 and a['longitude'] != 0
        ]
        
        print(f"📊 Found {len(atms)} ATMs, {len(valid_atms)} with valid coordinates")
        
        # Prepare data for insertion
        data = [
            (
                a.get('bank_name', ''),
                a.get('name', 'ATM'),
                a.get('address', ''),
                float(a['latitude']),
                float(a['longitude']),
                'atm'
            )
            for a in valid_atms
        ]
        
        # Insert data
        cur = conn.cursor()
        execute_values(
            cur,
            """
            INSERT INTO competitors (bank_name, name, address, latitude, longitude, type)
            VALUES %s
            """,
            data
        )
        
        conn.commit()
        cur.close()
        print(f"✅ Inserted {len(data)} competition ATMs")
        return len(data)
        
    except Exception as e:
        print(f"❌ Error loading ATMs: {e}")
        conn.rollback()
        return 0

def update_geometry(conn):
    """Update PostGIS geometry column from lat/lng"""
    try:
        cur = conn.cursor()
        cur.execute("""
            UPDATE competitors 
            SET location = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)
            WHERE location IS NULL
        """)
        updated = cur.rowcount
        conn.commit()
        cur.close()
        print(f"✅ Updated {updated} geometry records")
        return True
    except Exception as e:
        print(f"❌ Error updating geometry: {e}")
        conn.rollback()
        return False

def show_summary(conn):
    """Show summary statistics"""
    try:
        cur = conn.cursor()
        
        # Total count
        cur.execute("SELECT COUNT(*) FROM competitors")
        total = cur.fetchone()[0]
        
        # Count by bank
        cur.execute("""
            SELECT bank_name, type, COUNT(*) 
            FROM competitors 
            GROUP BY bank_name, type 
            ORDER BY bank_name, type
        """)
        breakdown = cur.fetchall()
        
        cur.close()
        
        print("\n" + "="*50)
        print("📊 SUPABASE COMPETITORS TABLE SUMMARY")
        print("="*50)
        print(f"Total records: {total}\n")
        print("Breakdown by bank and type:")
        print("-" * 50)
        for bank, typ, count in breakdown:
            print(f"  {bank:20s} ({typ:6s}): {count:4d}")
        print("="*50)
        
        return True
    except Exception as e:
        print(f"❌ Error showing summary: {e}")
        return False

def main():
    print("🚀 Starting Supabase competitor data population...\n")
    
    # Connect to database
    conn = connect_db()
    if not conn:
        print("❌ Failed to connect to database. Check your .env configuration.")
        return
    
    try:
        # Add type column if needed
        add_type_column(conn)
        
        # Clear existing data
        if not clear_existing_data(conn):
            return
        
        # Load branches
        branches_count = load_branches(conn)
        
        # Load ATMs
        atms_count = load_atms(conn)
        
        # Update geometry
        update_geometry(conn)
        
        # Show summary
        show_summary(conn)
        
        print(f"\n✅ Successfully populated Supabase with {branches_count} branches and {atms_count} ATMs!")
        
    finally:
        conn.close()
        print("\n🔌 Database connection closed")

if __name__ == "__main__":
    main()
