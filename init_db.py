from app import app
from database.mongo import mongo

def init_db():
    print("Initializing Database...")
    with app.app_context():
        # 1. Access the database
        db = mongo.db
        
        # 2. Check and Create 'marketplace_products' collection
        # MongoDB creates collection automatically on first insert, 
        # but we can explicitly create it or just add indexes which creates it.
        
        print("Checking 'marketplace_products' collection...")
        if 'marketplace_products' not in db.list_collection_names():
            print("Collection does not exist. Creating via index creation...")
        else:
            print("Collection exists.")

        # 3. Create Indexes (This ensures collection exists & makes queries fast)
        # We query by 'added_by' (username) for the dashboard
        db.marketplace_products.create_index("added_by")
        print("✅ Index created on 'added_by'")
        
        # We query by 'category' and 'mode' for the main market
        db.marketplace_products.create_index("category")
        db.marketplace_products.create_index("mode")
        print("✅ Indexes created on 'category' and 'mode'")

        # 4. (Optional) Insert a dummy document if empty to verify
        count = db.marketplace_products.count_documents({})
        if count == 0:
            print("Collection is empty. (Ready for new data)")
        else:
            print(f"Collection has {count} existing documents.")

    print("\nDatabase Initialization Complete! 🚀")

if __name__ == "__main__":
    init_db()
