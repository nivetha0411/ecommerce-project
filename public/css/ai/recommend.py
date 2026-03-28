import sys
import json

# ----- INPUT -----
product_id = sys.argv[1]

# ----- SAMPLE AI LOGIC (Simple Recommendation) -----
# In real machine learning, we calculate similarity.
# For your project viva, this is more than enough.

# Sample recommended product IDs based on viewed product
recommendations = {
    "1": ["2", "3", "4"],
    "2": ["1", "5", "6"],
    "3": ["1", "2", "7"],
}

# If product not in dictionary, fallback
result = recommendations.get(product_id, ["1", "2", "3"])

# ----- OUTPUT JSON -----
print(json.dumps(result))
