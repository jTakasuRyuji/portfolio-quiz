output "dynamodb_table_name" {
  description = "Name of the DynamoDB table storing quiz sets (initially 0 items)."
  value       = aws_dynamodb_table.quiz_sets.name
}

output "web_bucket_name" {
  description = "Name of the S3 bucket hosting the static web frontend."
  value       = aws_s3_bucket.web.id
}

output "web_bucket_website_endpoint" {
  description = "Static website endpoint of the S3 bucket."
  value       = aws_s3_bucket_website_configuration.web.website_endpoint
}

output "lambda_function_name" {
  description = "Name of the deployed AWS Lambda API function."
  value       = aws_lambda_function.api.function_name
}

output "api_base_url" {
  description = "Base URL of the deployed REST API Gateway stage."
  value = (
    var.use_localstack
    ? "${var.localstack_endpoint}/_aws/execute-api/${aws_api_gateway_rest_api.quiz_api.id}/${aws_api_gateway_stage.v1.stage_name}"
    : aws_api_gateway_stage.v1.invoke_url
  )
}
