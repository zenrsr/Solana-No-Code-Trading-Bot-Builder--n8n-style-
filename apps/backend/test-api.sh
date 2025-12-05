#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

BASE_URL="http://localhost:3000"

echo -e "${BLUE}======================================${NC}"
echo -e "${BLUE}  API ENDPOINT TESTING SUITE${NC}"
echo -e "${BLUE}======================================${NC}\n"

# Test counter
PASS=0
FAIL=0

# Helper function to print test results
test_result() {
    if [ $1 -eq 0 ]; then
        echo -e "${GREEN}✓ PASS${NC}: $2"
        ((PASS++))
    else
        echo -e "${RED}✗ FAIL${NC}: $2"
        ((FAIL++))
    fi
}

# Test 1: GET /nodes (No auth required)
echo -e "\n${YELLOW}[TEST 1] GET /nodes - Fetch all available nodes${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" $BASE_URL/nodes)
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')
if [ "$HTTP_CODE" = "200" ]; then
    test_result 0 "GET /nodes returned 200"
    echo "Response: $(echo $BODY | jq -c '.[] | {title, type}' 2>/dev/null || echo $BODY)"
else
    test_result 1 "GET /nodes failed with code $HTTP_CODE"
fi

# Test 2: POST /signup - Create new user
echo -e "\n${YELLOW}[TEST 2] POST /signup - Create new test user${NC}"
USERNAME="testuser_$(date +%s)"
PASSWORD="test123456"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/signup \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')
if [ "$HTTP_CODE" = "201" ]; then
    test_result 0 "POST /signup created user successfully"
    TOKEN=$(echo $BODY | jq -r '.token')
    USER_ID=$(echo $BODY | jq -r '.userId')
    echo "Token: ${TOKEN:0:20}..."
    echo "UserId: $USER_ID"
else
    test_result 1 "POST /signup failed with code $HTTP_CODE"
    echo "Response: $BODY"
fi

# Test 3: POST /signup - Duplicate username (should fail)
echo -e "\n${YELLOW}[TEST 3] POST /signup - Try duplicate username (should fail)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/signup \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
if [ "$HTTP_CODE" = "500" ]; then
    test_result 0 "POST /signup correctly rejected duplicate username"
else
    test_result 1 "POST /signup should have rejected duplicate (got $HTTP_CODE)"
fi

# Test 4: POST /signup - Invalid data (short password)
echo -e "\n${YELLOW}[TEST 4] POST /signup - Invalid data (password too short)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/signup \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"test2\",\"password\":\"123\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
if [ "$HTTP_CODE" = "400" ]; then
    test_result 0 "POST /signup correctly validated password length"
else
    test_result 1 "POST /signup should have returned 400 (got $HTTP_CODE)"
fi

# Test 5: POST /signin - Valid credentials
echo -e "\n${YELLOW}[TEST 5] POST /signin - Login with valid credentials${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/signin \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"$USERNAME\",\"password\":\"$PASSWORD\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')
if [ "$HTTP_CODE" = "200" ]; then
    test_result 0 "POST /signin successful"
    TOKEN=$(echo $BODY | jq -r '.token')
    echo "Token: ${TOKEN:0:20}..."
else
    test_result 1 "POST /signin failed with code $HTTP_CODE"
fi

# Test 6: POST /signin - Invalid password
echo -e "\n${YELLOW}[TEST 6] POST /signin - Invalid password (should fail)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/signin \
    -H "Content-Type: application/json" \
    -d "{\"username\":\"$USERNAME\",\"password\":\"wrongpassword\"}")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
if [ "$HTTP_CODE" = "401" ]; then
    test_result 0 "POST /signin correctly rejected invalid password"
else
    test_result 1 "POST /signin should return 401 (got $HTTP_CODE)"
fi

# Test 7: POST /workflow - Without auth (should fail)
echo -e "\n${YELLOW}[TEST 7] POST /workflow - Without auth token (should fail)${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/workflow \
    -H "Content-Type: application/json" \
    -d '{"nodes":[],"edges":[]}')
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
if [ "$HTTP_CODE" = "401" ]; then
    test_result 0 "POST /workflow correctly required authentication"
else
    test_result 1 "POST /workflow should return 401 (got $HTTP_CODE)"
fi

# Test 8: POST /workflow - Create workflow with auth
echo -e "\n${YELLOW}[TEST 8] POST /workflow - Create workflow with auth${NC}"
WORKFLOW_DATA='{
  "nodes": [
    {
      "id": "node_1",
      "nodeId": "6918df017381bb18f54d7670",
      "position": {"x": 100, "y": 100},
      "data": {
        "kind": "TRIGGER",
        "metadata": {"interval": 5}
      },
      "credentials": {}
    }
  ],
  "edges": []
}'
RESPONSE=$(curl -s -w "\n%{http_code}" -X POST $BASE_URL/workflow \
    -H "Content-Type: application/json" \
    -H "Authorization: Bearer $TOKEN" \
    -d "$WORKFLOW_DATA")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')
if [ "$HTTP_CODE" = "201" ]; then
    test_result 0 "POST /workflow created successfully"
    WORKFLOW_ID=$(echo $BODY | jq -r '.workflowId')
    echo "Workflow ID: $WORKFLOW_ID"
else
    test_result 1 "POST /workflow failed with code $HTTP_CODE"
    echo "Response: $BODY"
fi

# Test 9: GET /workflows - Get all user workflows
echo -e "\n${YELLOW}[TEST 9] GET /workflows - Fetch all user workflows${NC}"
RESPONSE=$(curl -s -w "\n%{http_code}" $BASE_URL/workflows \
    -H "Authorization: Bearer $TOKEN")
HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
BODY=$(echo "$RESPONSE" | sed '$d')
if [ "$HTTP_CODE" = "200" ]; then
    test_result 0 "GET /workflows successful"
    echo "Workflows: $(echo $BODY | jq -c '.[] | {_id, userId}' 2>/dev/null || echo $BODY)"
else
    test_result 1 "GET /workflows failed with code $HTTP_CODE"
fi

# Test 10: GET /workflow/:workflowId - Get specific workflow
echo -e "\n${YELLOW}[TEST 10] GET /workflow/:workflowId - Fetch specific workflow${NC}"
if [ -n "$WORKFLOW_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" $BASE_URL/workflow/$WORKFLOW_ID \
        -H "Authorization: Bearer $TOKEN")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')
    if [ "$HTTP_CODE" = "200" ]; then
        test_result 0 "GET /workflow/:workflowId successful"
        echo "Workflow nodes count: $(echo $BODY | jq '.nodes | length' 2>/dev/null || echo 'N/A')"
    else
        test_result 1 "GET /workflow/:workflowId failed with code $HTTP_CODE"
    fi
else
    test_result 1 "GET /workflow/:workflowId - No workflow ID available"
fi

# Test 11: GET /workflow/:workflowId - Without auth (should fail)
echo -e "\n${YELLOW}[TEST 11] GET /workflow/:workflowId - Without auth (should fail)${NC}"
if [ -n "$WORKFLOW_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" $BASE_URL/workflow/$WORKFLOW_ID)
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    if [ "$HTTP_CODE" = "401" ]; then
        test_result 0 "GET /workflow/:workflowId correctly required auth"
    else
        test_result 1 "GET /workflow/:workflowId should return 401 (got $HTTP_CODE)"
    fi
else
    test_result 1 "GET /workflow/:workflowId - No workflow ID available"
fi

# Test 12: PUT /workflow/:workflowId - Update workflow
echo -e "\n${YELLOW}[TEST 12] PUT /workflow/:workflowId - Update workflow${NC}"
if [ -n "$WORKFLOW_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" -X PUT $BASE_URL/workflow/$WORKFLOW_ID \
        -H "Authorization: Bearer $TOKEN" \
        -H "Content-Type: application/json" \
        -d '{"nodes":[],"edges":[]}')
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    if [ "$HTTP_CODE" = "200" ]; then
        test_result 0 "PUT /workflow/:workflowId successful"
    else
        test_result 1 "PUT /workflow/:workflowId failed with code $HTTP_CODE"
    fi
else
    test_result 1 "PUT /workflow/:workflowId - No workflow ID available"
fi

# Test 13: GET /workflow/executions/:workflowId - Get executions
echo -e "\n${YELLOW}[TEST 13] GET /workflow/executions/:workflowId - Fetch executions${NC}"
if [ -n "$WORKFLOW_ID" ]; then
    RESPONSE=$(curl -s -w "\n%{http_code}" $BASE_URL/workflow/executions/$WORKFLOW_ID \
        -H "Authorization: Bearer $TOKEN")
    HTTP_CODE=$(echo "$RESPONSE" | tail -n1)
    BODY=$(echo "$RESPONSE" | sed '$d')
    if [ "$HTTP_CODE" = "200" ]; then
        test_result 0 "GET /workflow/executions/:workflowId successful"
        echo "Executions: $(echo $BODY | jq -c '.' 2>/dev/null || echo $BODY)"
    else
        test_result 1 "GET /workflow/executions/:workflowId failed with code $HTTP_CODE"
    fi
else
    test_result 1 "GET /workflow/executions/:workflowId - No workflow ID available"
fi

# Final Summary
echo -e "\n${BLUE}======================================${NC}"
echo -e "${BLUE}  TEST SUMMARY${NC}"
echo -e "${BLUE}======================================${NC}"
echo -e "${GREEN}Passed: $PASS${NC}"
echo -e "${RED}Failed: $FAIL${NC}"
echo -e "${BLUE}Total: $((PASS + FAIL))${NC}"
echo ""

if [ $FAIL -eq 0 ]; then
    echo -e "${GREEN}🎉 All tests passed!${NC}"
    exit 0
else
    echo -e "${RED}⚠️  Some tests failed${NC}"
    exit 1
fi
