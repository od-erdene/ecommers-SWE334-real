import fs from "fs";

// Define your actual routes based on your route files
const routes = {
  "Auth": [
    { method: "POST", path: "/auth/signup", description: "Register a new user" },
    { method: "POST", path: "/auth/login", description: "Login user" },
  ],
  "Users": [
    { method: "GET", path: "/users", description: "Get all users (admin only)" },
  ],
  "Products": [
    { method: "GET", path: "/products", description: "Get all products" },
    { method: "GET", path: "/products/:id", description: "Get product by ID" },
    { method: "POST", path: "/products", description: "Create product (admin)" },
    { method: "PUT", path: "/products/:id", description: "Update product (admin)" },
    { method: "DELETE", path: "/products/:id", description: "Delete product (admin)" },
  ],
  "Categories": [
    { method: "GET", path: "/categories", description: "Get all categories" },
    { method: "GET", path: "/categories/:id", description: "Get category by ID" },
    { method: "POST", path: "/categories", description: "Create category (admin)" },
    { method: "PUT", path: "/categories/:id", description: "Update category (admin)" },
    { method: "DELETE", path: "/categories/:id", description: "Delete category (admin)" },
  ],
  "Cart": [
    { method: "GET", path: "/cart", description: "Get user cart" },
    { method: "POST", path: "/cart/add", description: "Add item to cart" },
    { method: "PUT", path: "/cart/:id", description: "Update cart item quantity" },
    { method: "DELETE", path: "/cart/:id", description: "Remove item from cart" },
  ],
  "Cart Items": [
    { method: "GET", path: "/cart-items/:cart_id", description: "Get cart items by cart ID" },
    { method: "POST", path: "/cart-items", description: "Create cart item" },
    { method: "PUT", path: "/cart-items/:id", description: "Update cart item" },
    { method: "DELETE", path: "/cart-items/:id", description: "Delete cart item" },
  ],
  "Orders": [
    { method: "GET", path: "/orders", description: "Get order history" },
    { method: "POST", path: "/orders/checkout", description: "Checkout cart and create order" },
  ],
  "Order Items": [
    { method: "GET", path: "/order-items/order/:order_id", description: "Get all items in an order" },
  ],
  "Files": [
    { method: "POST", path: "/files/upload", description: "Upload file" },
  ],
  "OTP": [
    { method: "POST", path: "/otp/send", description: "Send OTP to email" },
  ],
  "Logs": [
    { method: "GET", path: "/logs/logs", description: "Get all logs (admin only)" },
  ]
};

// Sample request bodies for your actual endpoints
const sampleBodies = {
  // Auth
  "POST /auth/signup": {
    "email": "user@example.com",
    "password": "password123",
    "role": "user"
  },
  "POST /auth/login": {
    "email": "user@example.com",
    "password": "password123"
  },
  
  // Products
  "POST /products": {
    "name": "Sample Product",
    "price": 99.99,
    "stock": 100,
    "category_id": 1,
    "description": "Product description here",
    "image_url": "https://example.com/image.jpg"
  },
  "PUT /products/:id": {
    "name": "Updated Product Name",
    "price": 89.99,
    "stock": 150,
    "category_id": 1,
    "description": "Updated description",
    "image_url": "https://example.com/image.jpg"
  },
  
  // Categories
  "POST /categories": {
    "name": "Electronics"
  },
  "PUT /categories/:id": {
    "name": "Updated Category Name"
  },
  
  // Cart
  "POST /cart/add": {
    "product_id": 1,
    "quantity": 2
  },
  "PUT /cart/:id": {
    "quantity": 3
  },
  
  // Cart Items
  "POST /cart-items": {
    "cart_id": 1,
    "product_id": 1,
    "quantity": 2
  },
  "PUT /cart-items/:id": {
    "quantity": 3
  },
  
  // OTP
  "POST /otp/send": {
    "email": "user@example.com"
  }
};

// Generate Postman collection
const generatePostmanCollection = (routes) => {
  const collection = {
    info: {
      name: "E-Commerce API",
      description: "Auto-generated Postman collection from Express routes",
      schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
    },
    variable: [
      {
        key: "base_url",
        value: "http://localhost:3000",
        type: "string"
      },
      {
        key: "token",
        value: "",
        type: "string"
      }
    ],
    item: []
  };

  // Create folders for each route group
  Object.keys(routes).forEach(groupName => {
    const folder = {
      name: groupName,
      item: []
    };

    routes[groupName].forEach(route => {
      const item = {
        name: route.description || `${route.method} ${route.path}`,
        request: {
          method: route.method,
          header: [
            {
              key: "Content-Type",
              value: "application/json",
              type: "text"
            }
          ],
          url: {
            raw: "{{base_url}}" + route.path,
            host: ["{{base_url}}"],
            path: route.path.split('/').filter(Boolean).map(segment => 
              segment.startsWith(':') ? `:${segment.slice(1)}` : segment
            )
          }
        },
        response: []
      };

      // Add auth header for protected routes (all except signup, login, and public product/category views)
      const publicPaths = [
        '/auth/signup', 
        '/auth/login', 
        '/products', 
        '/products/:id',
        '/categories',
        '/categories/:id'
      ];
      
      if (!publicPaths.includes(route.path)) {
        item.request.header.push({
          key: "Authorization",
          value: "Bearer {{token}}",
          type: "text"
        });
      }

      // Add body for POST, PUT, PATCH requests
      if (['POST', 'PUT', 'PATCH'].includes(route.method)) {
        const bodyKey = `${route.method} ${route.path}`;
        const sampleBody = sampleBodies[bodyKey];
        
        // Special handling for file upload
        if (route.path === '/files/upload') {
          item.request.body = {
            mode: "formdata",
            formdata: [
              {
                key: "file",
                type: "file",
                src: []
              }
            ]
          };
          // Remove Content-Type header for multipart/form-data (Postman sets it automatically)
          item.request.header = item.request.header.filter(h => h.key !== 'Content-Type');
        } else {
          item.request.body = {
            mode: "raw",
            raw: JSON.stringify(sampleBody || {}, null, 2),
            options: {
              raw: {
                language: "json"
              }
            }
          };
        }
      }

      folder.item.push(item);
    });

    collection.item.push(folder);
  });

  return collection;
};

// Generate and save collection
const collection = generatePostmanCollection(routes);
const outputPath = './postman_collection.json';

fs.writeFileSync(outputPath, JSON.stringify(collection, null, 2));

console.log('\n✅ Postman collection generated successfully!');
console.log(`📁 File saved to: ${outputPath}`);
console.log(`\n📊 Summary:`);
console.log(`   Total folders: ${collection.item.length}`);
console.log(`   Total requests: ${collection.item.reduce((sum, folder) => sum + folder.item.length, 0)}`);
console.log('\n📥 Import instructions:');
console.log('   1. Open Postman');
console.log('   2. Click "Import" button');
console.log('   3. Select the generated JSON file');
console.log('   4. Update {{base_url}} if needed (default: http://localhost:3000)');
console.log('\n🔐 Authentication flow:');
console.log('   1. POST /auth/signup - Create a new user');
console.log('   2. POST /auth/login - Get your JWT token');
console.log('   3. Copy the token from response');
console.log('   4. Set it in {{token}} variable (top right in Postman)');
console.log('   5. All protected routes will automatically use it!');
console.log('\n💡 Note: Products and Categories GET requests are public (no auth needed)\n');