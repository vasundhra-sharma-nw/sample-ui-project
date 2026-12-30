# Deploying react-ops-console to ECS Fargate

Creates: ECR repo, ECS cluster/service (Fargate), ALB (HTTP, or HTTPS with an ACM cert),
security groups, IAM roles, CloudWatch logs, CPU autoscaling.

## Deploy

```sh
cd infra/terraform
terraform init

# 1. Create the ECR repo first so there is somewhere to push the image
terraform apply -target=aws_ecr_repository.this

# 2. Build and push the image (from the project root)
REPO=$(terraform output -raw ecr_repository_url)
aws ecr get-login-password --region us-east-1 | docker login --username AWS --password-stdin "${REPO%%/*}"
docker build -t "$REPO:latest" ../..
docker push "$REPO:latest"

# 3. Everything else
terraform apply
terraform output app_url
```

## Releasing a new version

Push a new tag, then either `terraform apply -var image_tag=<tag>` or, for the `latest` tag:

```sh
aws ecs update-service --cluster react-ops-console --service react-ops-console --force-new-deployment
```

Defaults use the default VPC with public subnets and public task IPs. For production, pass
`vpc_id`, private `task_subnet_ids`, `assign_public_ip=false` (needs NAT or ECR/S3/Logs VPC
endpoints) and a `certificate_arn`.
