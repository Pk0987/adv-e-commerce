# E-commerce Project Testing Guide

This guide explains how to verify the E-commerce microservices and perform manual testing.

## 1. Verify Services

Ensure all containers are running:
```bash
docker-compose ps
```
You should see all 10+ containers in `Up` state.

### Frontend Application
Access the new Angular UI:
- URL: [http://localhost:4200](http://localhost:4200)
- Login with the client credentials if prompted (or use the Login button).
*Note: Ensure you have popups enabled if using Keycloak login.*

### Discovery Server (Eureka)
Access the Eureka Dashboard to see registered services:
- URL: [http://localhost:8761](http://localhost:8761)
- Verify that `API-GATEWAY`, `PRODUCT-SERVICE`, `ORDER-SERVICE`, `INVENTORY-SERVICE`, and `NOTIFICATION-SERVICE` are listed.

### Zipkin (Distributed Tracing)
Access the Zipkin UI:
- URL: [http://localhost:9411](http://localhost:9411)

## 2. Authentication (Keycloak)
The API Gateway requires a valid JWT token for most endpoints.

### Setup
1. Access Keycloak Console: [http://localhost:8080](http://localhost:8080)
2. Login with `admin`/`admin`.

#### Configure Frontend Client (One-time setup)
The frontend needs a public client `angular-client`. I have already created it via script, but if you reset the database, run:
```bash
export TOKEN=$(curl -s -d "client_id=admin-cli" -d "username=admin" -d "password=admin" -d "grant_type=password" http://localhost:8080/realms/master/protocol/openid-connect/token | grep -oE '"access_token":"[^"]+"' | cut -d'"' -f4)

curl -X POST -H "Content-Type: application/json" -H "Authorization: Bearer $TOKEN" \
-d '{"clientId": "angular-client", "enabled": true, "publicClient": true, "directAccessGrantsEnabled": true, "standardFlowEnabled": true, "implicitFlowEnabled": false, "redirectUris": ["*"], "webOrigins": ["*"]}' \
http://localhost:8080/admin/realms/spring-boot-microservices-realm/clients
```

3. Select `spring-boot-microservices-realm`... of clients settings.
4. Go to **Clients** -> **spring-cloud-client** -> **Credentials**.
5. Copy the **Client Secret**.

### Obtain Access Token
Use `curl` or Postman to get a token using **Client Credentials** flow:

```bash
curl -X POST http://localhost:8080/realms/spring-boot-microservices-realm/protocol/openid-connect/token \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "client_id=spring-cloud-client" \
  -d "client_secret=<YOUR_CLIENT_SECRET>" \
  -d "grant_type=client_credentials"
```
*Replace `<YOUR_CLIENT_SECRET>` with the secret you copied.*

Copy the `access_token` from the JSON response.

## 3. API Testing

All API requests go through the **API Gateway** at `http://localhost:8181`.

### Product Service
**Create Product:**
```bash
curl -X POST http://localhost:8181/api/product \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "iPhone 13",
    "description": "Apple iPhone 13",
    "price": 1200
  }'
```

**Get Products:**
```bash
curl -X GET http://localhost:8181/api/product \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

### Inventory Service
**Check Stock:**
```bash
curl -X GET "http://localhost:8181/api/inventory?skuCode=iphone-13&skuCode=iphone13-red" \
  -H "Authorization: Bearer <ACCESS_TOKEN>"
```

### Order Service
**Place Order:**
```bash
curl -X POST http://localhost:8181/api/order \
  -H "Authorization: Bearer <ACCESS_TOKEN>" \
  -H "Content-Type: application/json" \
  -d '{
    "orderLineItemsDtoList": [
      {
        "skuCode": "iphone-13",
        "price": 1200,
        "quantity": 1
      }
    ]
  }'
```

## 4. Troubleshooting
- If a service is missing from Eureka, check logs: `docker-compose logs <service-name>`
- If `keycloak-mysql` fails, ensure you are running the updated `mysql:8.0` image (already fixed in `docker-compose.yml`).
