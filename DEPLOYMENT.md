# MediGuide AI: Cloud Deployment & Security Guide

This document outlines the strategy for deploying MediGuide AI to a production cloud environment with a focus on medical data security and compliance.

## 1. Recommended Architecture (AWS Example)

For a secure, scalable, and HIPAA-compliant-ready architecture:

- **Compute**: AWS ECS (Elastic Container Service) with Fargate (Serverless).
- **Database**: AWS RDS (Relational Database Service) running PostgreSQL (instead of SQLite).
- **Networking**: Private VPC with public/private subnets.
- **Load Balancing**: Application Load Balancer (ALB) with WAF (Web Application Firewall).
- **Secrets**: AWS Secrets Manager for API keys (Gemini, Database credentials).
- **Storage**: AWS S3 with encryption for any uploaded medical documents.

## 2. Security Implementation Steps

### A. Data Encryption
- **In Transit**: Enforce TLS 1.3 for all connections. Use AWS Certificate Manager (ACM) for SSL/TLS certificates.
- **At Rest**: Enable AES-256 encryption on RDS and S3 buckets.

### B. Identity & Access Management (IAM)
- Follow the **Principle of Least Privilege**.
- Use IAM Roles for ECS tasks instead of hardcoded access keys.
- Implement MFA (Multi-Factor Authentication) for all administrative access.

### C. Network Security
- **VPC Isolation**: Place the backend and database in private subnets.
- **Security Groups**: Only allow traffic to the backend from the ALB on port 3000.
- **WAF**: Enable AWS WAF to protect against common web exploits (SQLi, XSS).

### D. Secrets Management
Do NOT use `.env` files in production.
- Use **AWS Secrets Manager** or **GCP Secret Manager**.
- Inject secrets as environment variables at runtime into the container.

## 3. Database Migration (SQLite to PostgreSQL)

In `server.ts`, replace `better-sqlite3` with `pg` (node-postgres) or an ORM like Prisma/Drizzle.

```typescript
// Example Production Database Connection
import { Pool } from 'pg';
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: true }
});
```

## 4. Compliance Considerations (HIPAA/GDPR)

- **BAA**: Ensure you sign a Business Associate Addendum (BAA) with your cloud provider.
- **Audit Logs**: Enable CloudWatch Logs or Google Cloud Logging to track all access to PHI (Protected Health Information).
- **Data Retention**: Implement automated data deletion policies for expired records.

## 5. CI/CD Pipeline (Secure Deployment)

Use GitHub Actions or GitLab CI:
1. **Lint & Test**: Run `npm run lint` and safety tests.
2. **Security Scan**: Use `snyk` or `trivy` to scan the Docker image for vulnerabilities.
3. **Build & Push**: Build the Docker image and push to Amazon ECR.
4. **Deploy**: Update the ECS Service to use the new image.
