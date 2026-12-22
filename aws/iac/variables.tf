variable "project_name" {
  description = "Base prefix for all AWS resources."
  type        = string
  default     = "portfolio-quiz"
}

variable "environment" {
  description = "Deployment environment name (e.g. local, dev, prod)."
  type        = string
  default     = "dev"
}

variable "aws_region" {
  description = "Target AWS region."
  type        = string
  default     = "ap-northeast-1"
}

variable "use_localstack" {
  description = "When true, routes all AWS API calls to LocalStack."
  type        = bool
  default     = false
}

variable "localstack_endpoint" {
  description = "LocalStack gateway URL."
  type        = string
  default     = "http://localhost:4566"
}

variable "lambda_zip_path" {
  description = "Path to the packaged Lambda zip artifact."
  type        = string
  default     = "dist/lambda.zip"
}

variable "allowed_origin" {
  description = "CORS Access-Control-Allow-Origin value for the API."
  type        = string
  default     = "*"
}
