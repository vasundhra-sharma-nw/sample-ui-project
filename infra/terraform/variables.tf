variable "aws_region" {
  type    = string
  default = "us-east-1"
}

variable "name" {
  description = "Name prefix for all resources."
  type        = string
  default     = "react-ops-console"
}

variable "environment" {
  type    = string
  default = "dev"
}

# ---- Networking -------------------------------------------------------------
variable "vpc_id" {
  description = "Existing VPC ID. Leave empty to use the account's default VPC."
  type        = string
  default     = ""
}

variable "public_subnet_ids" {
  description = "Subnets for the ALB (at least 2 AZs). Empty = all subnets of the VPC."
  type        = list(string)
  default     = []
}

variable "task_subnet_ids" {
  description = "Subnets for the Fargate tasks. Empty = same as the ALB subnets."
  type        = list(string)
  default     = []
}

variable "assign_public_ip" {
  description = "Give tasks a public IP. Needed in public subnets without a NAT gateway (to pull from ECR). Set false when task_subnet_ids are private with NAT/endpoints."
  type        = bool
  default     = true
}

# ---- Container --------------------------------------------------------------
variable "image_tag" {
  description = "Tag of the image in the ECR repository to deploy."
  type        = string
  default     = "latest"
}

variable "container_port" {
  description = "Port nginx listens on (see nginx.conf)."
  type        = number
  default     = 8080
}

variable "cpu" {
  type    = number
  default = 256
}

variable "memory" {
  type    = number
  default = 512
}

variable "desired_count" {
  type    = number
  default = 2
}

variable "min_count" {
  type    = number
  default = 2
}

variable "max_count" {
  type    = number
  default = 6
}

variable "cpu_target_percent" {
  description = "Target average CPU % for autoscaling."
  type        = number
  default     = 60
}

variable "log_retention_days" {
  type    = number
  default = 30
}

# ---- HTTPS (optional) -------------------------------------------------------
variable "certificate_arn" {
  description = "ACM certificate ARN. If set, ALB serves HTTPS on 443 and HTTP redirects to it."
  type        = string
  default     = ""
}

variable "allowed_ingress_cidrs" {
  description = "CIDRs allowed to reach the ALB."
  type        = list(string)
  default     = ["0.0.0.0/0"]
}
