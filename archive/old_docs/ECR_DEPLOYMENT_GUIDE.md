# AWS ECR Deployment - Step by Step Guide

## ⚠️ Current Issue: IAM Permissions

Your IAM user `BedrockAPIKey-a8t6` needs ECR permissions.

### **Fix Option 1: Add Permissions via AWS Console**

1. Go to AWS Console: https://console.aws.amazon.com/iam/
2. Navigate to: **IAM → Users → BedrockAPIKey-a8t6**
3. Click **Add permissions → Attach policies directly**
4. Search and attach: **AmazonEC2ContainerRegistryFullAccess**
5. Click **Add permissions**

### **Fix Option 2: Create Repository via Console (Then Push from CLI)**

1. Go to: https://us-west-2.console.aws.amazon.com/ecr/repositories
2. Click **Create repository**
3. Settings:
   - **Visibility:** Private
   - **Repository name:** `raiffeisen-mcp`
   - **Image tag mutability:** Mutable
4. Click **Create repository**
5. Copy the **Repository URI** (e.g., `829278436345.dkr.ecr.us-west-2.amazonaws.com/raiffeisen-mcp`)

---

## 📦 After Repository is Created

### **Step 1: Build Docker Image**

```powershell
# Build the Docker image
docker build -t raiffeisen-mcp .

# This will take 2-5 minutes
# It packages: Python, your code, ML models, all dependencies
```

### **Step 2: Authenticate Docker to ECR**

```powershell
# Get ECR login token
& "C:\Program Files\Amazon\AWSCLIV2\aws.exe" ecr get-login-password --region us-west-2 | docker login --username AWS --password-stdin 829278436345.dkr.ecr.us-west-2.amazonaws.com
```

### **Step 3: Tag Image**

```powershell
# Tag the image with ECR repository URI
docker tag raiffeisen-mcp:latest 829278436345.dkr.ecr.us-west-2.amazonaws.com/raiffeisen-mcp:latest
```

### **Step 4: Push to ECR**

```powershell
# Push the image to AWS
docker push 829278436345.dkr.ecr.us-west-2.amazonaws.com/raiffeisen-mcp:latest

# This uploads ~500MB-1GB to AWS (takes 5-10 minutes depending on internet speed)
```

### **Step 5: Verify Upload**

```powershell
# List images in ECR
& "C:\Program Files\Amazon\AWSCLIV2\aws.exe" ecr list-images --repository-name raiffeisen-mcp --region us-west-2
```

---

## 🚀 Next Steps (After ECR Upload)

### **Option A: Deploy to ECS Fargate (Recommended)**

1. **Create ECS Cluster:**
   ```powershell
   & "C:\Program Files\Amazon\AWSCLIV2\aws.exe" ecs create-cluster --cluster-name raiffeisen-cluster --region us-west-2
   ```

2. **Create Task Definition** (defines container settings)
3. **Create Service** (runs the container 24/7)
4. **Configure Load Balancer** (gives public URL)

### **Option B: Deploy to AWS App Runner (Easiest)**

App Runner automatically:
- Builds from ECR
- Deploys container
- Gives HTTPS URL
- Auto-scales
- Simpler than ECS

Would you like detailed steps for ECS or App Runner?

---

## 💰 Cost Estimate

- **ECR Storage:** $0.10/GB/month (~$0.05-0.10/month for your image)
- **ECS Fargate:** ~$15-30/month (0.25 vCPU + 0.5GB RAM running 24/7)
- **App Runner:** ~$10-25/month (pay per use)
- **Load Balancer (if using ECS):** ~$20/month

**Total:** $15-50/month depending on traffic and configuration.

---

## 🔧 Troubleshooting

### **"docker: command not found"**
- Make sure Docker Desktop is running (check system tray)

### **"Access Denied" when pushing to ECR**
- Run the `ecr get-login-password` command again
- Check IAM user has `ecr:PutImage` permission

### **Build fails**
- Check `Dockerfile` is in project root
- Ensure `ml/models/` folder has the `.pkl` files
- Make sure `requirements.txt` is present

---

## 📝 Quick Reference

**Your AWS Account:** 829278436345  
**Region:** us-west-2  
**IAM User:** BedrockAPIKey-a8t6  
**ECR Repository (after creation):** `829278436345.dkr.ecr.us-west-2.amazonaws.com/raiffeisen-mcp`

---

**Ready to proceed?** Choose one of the permission fix options above, then we'll build and push! 🚀
