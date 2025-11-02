# MCP Server Deployment Guide

## 🚀 Deployment Options

### **Option 1: AWS ECS/Fargate (Recommended)**

#### **Step 1: Build and Test Locally**
```bash
# Build Docker image
docker build -t raiffeisen-mcp .

# Test locally with docker-compose
docker-compose up

# Verify it's working
# The server should start and load models
```

#### **Step 2: Push to AWS ECR**
```bash
# Login to ECR
aws ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin <your-account-id>.dkr.ecr.us-west-2.amazonaws.com

# Create ECR repository
aws ecr create-repository --repository-name raiffeisen-mcp --region us-west-2

# Tag image
docker tag raiffeisen-mcp:latest <your-account-id>.dkr.ecr.us-west-2.amazonaws.com/raiffeisen-mcp:latest

# Push image
docker push <your-account-id>.dkr.ecr.us-west-2.amazonaws.com/raiffeisen-mcp:latest
```

#### **Step 3: Create ECS Task Definition**

Create `ecs-task-definition.json`:
```json
{
  "family": "raiffeisen-mcp",
  "networkMode": "awsvpc",
  "requiresCompatibilities": ["FARGATE"],
  "cpu": "512",
  "memory": "1024",
  "containerDefinitions": [
    {
      "name": "mcp-server",
      "image": "<your-account-id>.dkr.ecr.us-west-2.amazonaws.com/raiffeisen-mcp:latest",
      "portMappings": [
        {
          "containerPort": 8000,
          "protocol": "tcp"
        }
      ],
      "environment": [
        {"name": "SUPABASE_HOST", "value": "aws-0-eu-west-1.pooler.supabase.com"},
        {"name": "SUPABASE_PORT", "value": "5432"},
        {"name": "SUPABASE_DB", "value": "postgres"},
        {"name": "SUPABASE_USER", "value": "postgres.ljetrhxwcklhwivtmwmu"}
      ],
      "secrets": [
        {
          "name": "SUPABASE_PASSWORD",
          "valueFrom": "arn:aws:secretsmanager:us-west-2:<account>:secret:raiffeisen/supabase"
        },
        {
          "name": "AWS_ACCESS_KEY_ID",
          "valueFrom": "arn:aws:secretsmanager:us-west-2:<account>:secret:raiffeisen/aws-key"
        },
        {
          "name": "AWS_SECRET_ACCESS_KEY",
          "valueFrom": "arn:aws:secretsmanager:us-west-2:<account>:secret:raiffeisen/aws-secret"
        }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/raiffeisen-mcp",
          "awslogs-region": "us-west-2",
          "awslogs-stream-prefix": "mcp"
        }
      }
    }
  ]
}
```

#### **Step 4: Deploy to ECS**
```bash
# Register task definition
aws ecs register-task-definition --cli-input-json file://ecs-task-definition.json

# Create ECS cluster
aws ecs create-cluster --cluster-name raiffeisen-cluster --region us-west-2

# Create service
aws ecs create-service \
  --cluster raiffeisen-cluster \
  --service-name mcp-server \
  --task-definition raiffeisen-mcp \
  --desired-count 1 \
  --launch-type FARGATE \
  --network-configuration "awsvpcConfiguration={subnets=[subnet-xxx],securityGroups=[sg-xxx],assignPublicIp=ENABLED}"
```

#### **Step 5: Configure Load Balancer (Optional)**
```bash
# Create Application Load Balancer
aws elbv2 create-load-balancer \
  --name raiffeisen-mcp-lb \
  --subnets subnet-xxx subnet-yyy \
  --security-groups sg-xxx

# Create target group
aws elbv2 create-target-group \
  --name raiffeisen-mcp-tg \
  --protocol HTTP \
  --port 8000 \
  --vpc-id vpc-xxx \
  --target-type ip

# Update ECS service to use load balancer
aws ecs update-service \
  --cluster raiffeisen-cluster \
  --service mcp-server \
  --load-balancers "targetGroupArn=arn:aws:elasticloadbalancing:...,containerName=mcp-server,containerPort=8000"
```

---

### **Option 2: AWS Lambda (For Lightweight Deployments)**

⚠️ **Note:** Lambda has a 250MB deployment package limit. Your models may exceed this. Consider using Lambda Layers or EFS.

---

### **Option 3: AWS App Runner (Easiest)**

```bash
# Create App Runner service (auto-builds from GitHub)
aws apprunner create-service \
  --service-name raiffeisen-mcp \
  --source-configuration '{
    "CodeRepository": {
      "RepositoryUrl": "https://github.com/your-repo",
      "SourceCodeVersion": {"Type": "BRANCH", "Value": "main"},
      "CodeConfiguration": {
        "ConfigurationSource": "API",
        "CodeConfigurationValues": {
          "Runtime": "PYTHON_3",
          "BuildCommand": "pip install -r requirements.txt",
          "StartCommand": "python mcp_server/server.py",
          "Port": "8000"
        }
      }
    }
  }'
```

---

## 🔐 Security Considerations

1. **Store secrets in AWS Secrets Manager:**
```bash
aws secretsmanager create-secret \
  --name raiffeisen/supabase \
  --secret-string "Raiffeisen"

aws secretsmanager create-secret \
  --name raiffeisen/aws-key \
  --secret-string "your-aws-key"
```

2. **Configure VPC security groups:**
   - Allow inbound on port 8000 only from Bedrock service IPs
   - Allow outbound to Supabase (port 5432)

3. **Enable CloudWatch Logs:**
   - Monitor server health
   - Track tool calls from agents

---

## 🔗 Connecting Bedrock Agents

Once deployed, get your server URL (e.g., `http://raiffeisen-mcp-lb-xxx.us-west-2.elb.amazonaws.com:8000`)

### **Create Bedrock Agent:**
```bash
aws bedrock-agent create-agent \
  --agent-name "Branch Insights Analyst" \
  --foundation-model "anthropic.claude-3-5-sonnet-20241022-v2:0" \
  --instruction "You analyze branch data and provide insights on market trends and competitor positioning."

# Add action group pointing to MCP server
aws bedrock-agent create-agent-action-group \
  --agent-id <agent-id> \
  --action-group-name "raiffeisen-mcp-tools" \
  --action-group-executor '{"customControl": "ENABLED"}' \
  --api-schema '{
    "payload": "openapi.json"
  }'
```

---

## 📊 Monitoring

```bash
# View logs
aws logs tail /ecs/raiffeisen-mcp --follow

# Check service health
aws ecs describe-services --cluster raiffeisen-cluster --services mcp-server

# Monitor metrics
aws cloudwatch get-metric-statistics \
  --namespace AWS/ECS \
  --metric-name CPUUtilization \
  --dimensions Name=ServiceName,Value=mcp-server
```

---

## 🔄 Updates

```bash
# Rebuild and push new image
docker build -t raiffeisen-mcp .
docker tag raiffeisen-mcp:latest <ecr-url>:latest
docker push <ecr-url>:latest

# Force ECS to pull new image
aws ecs update-service \
  --cluster raiffeisen-cluster \
  --service mcp-server \
  --force-new-deployment
```
