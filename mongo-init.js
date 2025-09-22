// MongoDB initialization script
db = db.getSiblingDB('harassment_detection');

// Create collections with validation
db.createCollection('users', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['username', 'email', 'password'],
      properties: {
        username: {
          bsonType: 'string',
          minLength: 3,
          maxLength: 30
        },
        email: {
          bsonType: 'string',
          pattern: '^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$'
        },
        password: {
          bsonType: 'string',
          minLength: 6
        },
        role: {
          bsonType: 'string',
          enum: ['user', 'admin']
        }
      }
    }
  }
});

db.createCollection('messages', {
  validator: {
    $jsonSchema: {
      bsonType: 'object',
      required: ['content', 'sender', 'senderName'],
      properties: {
        content: {
          bsonType: 'string',
          maxLength: 1000
        },
        sender: {
          bsonType: 'objectId'
        },
        senderName: {
          bsonType: 'string'
        },
        label: {
          bsonType: 'string',
          enum: ['SAFE', 'HARASSMENT', 'HATE_SPEECH', 'PROFANITY', 'THREAT']
        },
        confidence: {
          bsonType: 'double',
          minimum: 0,
          maximum: 1
        },
        flagged: {
          bsonType: 'bool'
        }
      }
    }
  }
});

db.createCollection('reports');

// Create indexes for better performance
db.users.createIndex({ username: 1 }, { unique: true });
db.users.createIndex({ email: 1 }, { unique: true });
db.users.createIndex({ role: 1 });

db.messages.createIndex({ sender: 1, createdAt: -1 });
db.messages.createIndex({ flagged: 1, reviewed: 1 });
db.messages.createIndex({ label: 1, confidence: -1 });
db.messages.createIndex({ createdAt: -1 });

db.reports.createIndex({ status: 1, createdAt: -1 });
db.reports.createIndex({ reportedUser: 1, status: 1 });
db.reports.createIndex({ assignedTo: 1, status: 1 });

// Create default admin user
db.users.insertOne({
  username: 'admin',
  email: 'admin@example.com',
  password: '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj4J8K8K8K8K', // password: admin123
  role: 'admin',
  isActive: true,
  createdAt: new Date(),
  updatedAt: new Date()
});

print('Database initialized successfully!');
