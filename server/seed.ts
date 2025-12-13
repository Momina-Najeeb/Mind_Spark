import { db } from "./db";
import { courses } from "@shared/schema";
import { sql } from "drizzle-orm";

const seedCourses = [
  {
    title: "Introduction to Python Programming",
    description: "Master the fundamentals of Python programming. Learn variables, data types, control structures, functions, and object-oriented programming concepts.",
    level: "beginner",
    tags: ["programming", "python", "cs", "software"],
    content: [
      { 
        type: "video" as const, 
        title: "Python Tutorial for Beginners", 
        description: "Complete Python course covering all fundamentals",
        url: "https://www.youtube.com/watch?v=_uQrJ0TkZlc"
      },
      { 
        type: "video" as const, 
        title: "Python Functions Explained", 
        description: "Learn how to create and use functions in Python",
        url: "https://www.youtube.com/watch?v=9Os0o3wzS_I"
      },
      { 
        type: "note" as const, 
        title: "Python Basics", 
        text: `# Python Fundamentals

## Variables and Data Types
Python supports several data types:
- **Integers**: Whole numbers like 1, 42, -7
- **Floats**: Decimal numbers like 3.14, 2.0
- **Strings**: Text enclosed in quotes like "Hello"
- **Booleans**: True or False values
- **Lists**: Ordered collections like [1, 2, 3]
- **Dictionaries**: Key-value pairs like {"name": "John"}

## Basic Operators
- Arithmetic: +, -, *, /, //, %, **
- Comparison: ==, !=, <, >, <=, >=
- Logical: and, or, not

## Control Structures
\`\`\`python
# If statement
if condition:
    # code block
elif another_condition:
    # code block
else:
    # code block

# For loop
for item in collection:
    # process item

# While loop
while condition:
    # repeat code
\`\`\`

## Functions
\`\`\`python
def greet(name):
    return f"Hello, {name}!"

result = greet("World")
print(result)  # Output: Hello, World!
\`\`\``
      },
      { 
        type: "note" as const, 
        title: "Object-Oriented Programming in Python", 
        text: `# OOP in Python

## Classes and Objects
A class is a blueprint for creating objects.

\`\`\`python
class Dog:
    def __init__(self, name, age):
        self.name = name
        self.age = age
    
    def bark(self):
        return f"{self.name} says Woof!"

my_dog = Dog("Buddy", 3)
print(my_dog.bark())
\`\`\`

## Key OOP Concepts
1. **Encapsulation**: Bundling data with methods
2. **Inheritance**: Creating new classes from existing ones
3. **Polymorphism**: Same interface, different implementations
4. **Abstraction**: Hiding complex details`
      },
      { type: "flashcard" as const, title: "Python Syntax Quiz", text: "Test your knowledge of Python syntax" },
    ],
    iconColor: "#3776AB",
  },
  {
    title: "Web Development Fundamentals",
    description: "Build modern websites from scratch. Cover HTML, CSS, JavaScript, and responsive design principles for creating beautiful web experiences.",
    level: "beginner",
    tags: ["programming", "web", "cs", "software"],
    content: [
      { 
        type: "video" as const, 
        title: "HTML Full Course", 
        description: "Learn HTML from scratch - structure your web pages",
        url: "https://www.youtube.com/watch?v=pQN-pnXPaVg"
      },
      { 
        type: "video" as const, 
        title: "CSS Tutorial for Beginners", 
        description: "Master CSS styling and layouts",
        url: "https://www.youtube.com/watch?v=yfoY53QXEnI"
      },
      { 
        type: "video" as const, 
        title: "JavaScript Tutorial for Beginners", 
        description: "Complete JavaScript fundamentals course",
        url: "https://www.youtube.com/watch?v=W6NZfCO5SIk"
      },
      { 
        type: "note" as const, 
        title: "HTML Essentials", 
        text: `# HTML Fundamentals

## Document Structure
\`\`\`html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Page</title>
</head>
<body>
    <header>...</header>
    <main>...</main>
    <footer>...</footer>
</body>
</html>
\`\`\`

## Common Elements
- **Headings**: h1 to h6 for titles
- **Paragraphs**: p for text blocks
- **Links**: a with href attribute
- **Images**: img with src and alt
- **Lists**: ul/ol with li items
- **Divs**: div for grouping elements

## Semantic HTML
Use meaningful tags like header, nav, main, article, section, aside, and footer to improve accessibility and SEO.`
      },
      { 
        type: "note" as const, 
        title: "CSS Styling Guide", 
        text: `# CSS Fundamentals

## Selectors
\`\`\`css
/* Element selector */
p { color: blue; }

/* Class selector */
.highlight { background: yellow; }

/* ID selector */
#header { font-size: 24px; }

/* Descendant selector */
.container p { margin: 10px; }
\`\`\`

## Box Model
Every element is a box with:
- **Content**: The actual content
- **Padding**: Space inside the border
- **Border**: The border around padding
- **Margin**: Space outside the border

## Flexbox Layout
\`\`\`css
.container {
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 20px;
}
\`\`\`

## CSS Grid
\`\`\`css
.grid-container {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
}
\`\`\``
      },
      { type: "flashcard" as const, title: "Web Development Quiz", text: "Test your HTML, CSS, and JavaScript knowledge" },
    ],
    iconColor: "#E34F26",
  },
  {
    title: "Data Science with Python",
    description: "Analyze data like a pro. Learn pandas, NumPy, matplotlib, and scikit-learn for data manipulation, visualization, and machine learning.",
    level: "intermediate",
    tags: ["data", "python", "ai", "math"],
    content: [
      { 
        type: "video" as const, 
        title: "Python Pandas Tutorial", 
        description: "Complete pandas tutorial for data analysis",
        url: "https://www.youtube.com/watch?v=vmEHCJofslg"
      },
      { 
        type: "video" as const, 
        title: "NumPy Tutorial", 
        description: "Learn NumPy for numerical computing",
        url: "https://www.youtube.com/watch?v=QUT1VHiLmmI"
      },
      { 
        type: "video" as const, 
        title: "Matplotlib Tutorial", 
        description: "Data visualization with Matplotlib",
        url: "https://www.youtube.com/watch?v=3Xc3CA655Y4"
      },
      { 
        type: "note" as const, 
        title: "Pandas Essentials", 
        text: `# Pandas for Data Analysis

## DataFrames
The primary data structure in pandas:

\`\`\`python
import pandas as pd

# Create DataFrame
df = pd.DataFrame({
    'Name': ['Alice', 'Bob', 'Charlie'],
    'Age': [25, 30, 35],
    'City': ['NYC', 'LA', 'Chicago']
})

# Read from CSV
df = pd.read_csv('data.csv')

# Basic operations
df.head()        # First 5 rows
df.describe()    # Statistics
df.info()        # Data types
\`\`\`

## Data Selection
\`\`\`python
# Select column
df['Name']

# Select multiple columns
df[['Name', 'Age']]

# Filter rows
df[df['Age'] > 25]

# Loc and iloc
df.loc[0, 'Name']    # By label
df.iloc[0, 0]        # By position
\`\`\`

## Data Cleaning
\`\`\`python
df.dropna()          # Remove missing values
df.fillna(0)         # Fill missing values
df.drop_duplicates() # Remove duplicates
\`\`\``
      },
      { 
        type: "note" as const, 
        title: "Statistical Analysis", 
        text: `# Statistics for Data Science

## Descriptive Statistics
- **Mean**: Average value
- **Median**: Middle value
- **Mode**: Most frequent value
- **Standard Deviation**: Measure of spread
- **Variance**: Squared standard deviation

## Probability Distributions
1. **Normal Distribution**: Bell curve
2. **Binomial**: Success/failure outcomes
3. **Poisson**: Count of events

## Correlation
Measures relationship between variables:
- Positive: Both increase together
- Negative: One increases, other decreases
- Zero: No relationship

## Hypothesis Testing
1. State null hypothesis (H0)
2. Choose significance level (alpha)
3. Calculate test statistic
4. Compare p-value to alpha
5. Accept or reject H0`
      },
      { type: "flashcard" as const, title: "Data Science Vocabulary", text: "Essential terms and concepts" },
    ],
    iconColor: "#FF6F00",
  },
  {
    title: "Machine Learning Basics",
    description: "Understand the foundations of machine learning. Explore supervised and unsupervised learning, neural networks, and practical AI applications.",
    level: "intermediate",
    tags: ["ai", "data", "math", "programming"],
    content: [
      { 
        type: "video" as const, 
        title: "Machine Learning Course for Beginners", 
        description: "Complete introduction to machine learning",
        url: "https://www.youtube.com/watch?v=NWONeJKn6kc"
      },
      { 
        type: "video" as const, 
        title: "Neural Networks Explained", 
        description: "Understanding how neural networks work",
        url: "https://www.youtube.com/watch?v=aircAruvnKk"
      },
      { 
        type: "note" as const, 
        title: "Introduction to Machine Learning", 
        text: `# Machine Learning Fundamentals

## What is Machine Learning?
Machine learning is a subset of AI where computers learn from data without being explicitly programmed.

## Types of Machine Learning

### 1. Supervised Learning
Learning from labeled data:
- **Classification**: Predict categories (spam/not spam)
- **Regression**: Predict continuous values (house prices)

### 2. Unsupervised Learning
Finding patterns in unlabeled data:
- **Clustering**: Group similar items
- **Dimensionality Reduction**: Simplify data

### 3. Reinforcement Learning
Learning through trial and error with rewards.

## Common Algorithms
- Linear Regression
- Logistic Regression
- Decision Trees
- Random Forests
- Support Vector Machines (SVM)
- K-Nearest Neighbors (KNN)
- Neural Networks`
      },
      { 
        type: "note" as const, 
        title: "Building ML Models with Scikit-learn", 
        text: `# Scikit-learn Guide

## Basic Workflow
\`\`\`python
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_squared_error

# 1. Prepare data
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# 2. Create model
model = LinearRegression()

# 3. Train model
model.fit(X_train, y_train)

# 4. Make predictions
predictions = model.predict(X_test)

# 5. Evaluate
mse = mean_squared_error(y_test, predictions)
\`\`\`

## Model Evaluation
- **Accuracy**: Correct predictions / Total
- **Precision**: True positives / Predicted positives
- **Recall**: True positives / Actual positives
- **F1 Score**: Harmonic mean of precision and recall`
      },
      { type: "flashcard" as const, title: "ML Concepts Quiz", text: "Test your machine learning knowledge" },
    ],
    iconColor: "#00BFA5",
  },
  {
    title: "Database Design & SQL",
    description: "Design efficient databases and write powerful SQL queries. Learn normalization, joins, indexes, and database optimization techniques.",
    level: "beginner",
    tags: ["programming", "database", "cs", "software"],
    content: [
      { 
        type: "video" as const, 
        title: "SQL Tutorial - Full Database Course", 
        description: "Complete SQL course for beginners",
        url: "https://www.youtube.com/watch?v=HXV3zeQKqGY"
      },
      { 
        type: "video" as const, 
        title: "Database Design Course", 
        description: "Learn to design efficient databases",
        url: "https://www.youtube.com/watch?v=ztHopE5Wnpc"
      },
      { 
        type: "note" as const, 
        title: "SQL Query Guide", 
        text: `# SQL Fundamentals

## Basic Queries
\`\`\`sql
-- Select all columns
SELECT * FROM users;

-- Select specific columns
SELECT name, email FROM users;

-- Filter with WHERE
SELECT * FROM users WHERE age > 18;

-- Sort results
SELECT * FROM users ORDER BY name ASC;

-- Limit results
SELECT * FROM users LIMIT 10;
\`\`\`

## CRUD Operations
\`\`\`sql
-- Create (Insert)
INSERT INTO users (name, email) VALUES ('John', 'john@email.com');

-- Read (Select)
SELECT * FROM users WHERE id = 1;

-- Update
UPDATE users SET name = 'Jane' WHERE id = 1;

-- Delete
DELETE FROM users WHERE id = 1;
\`\`\`

## Joins
\`\`\`sql
-- Inner Join
SELECT users.name, orders.total
FROM users
INNER JOIN orders ON users.id = orders.user_id;

-- Left Join (all from left table)
SELECT users.name, orders.total
FROM users
LEFT JOIN orders ON users.id = orders.user_id;
\`\`\``
      },
      { 
        type: "note" as const, 
        title: "Database Design Principles", 
        text: `# Database Design

## Normalization
Process of organizing data to reduce redundancy:

### 1st Normal Form (1NF)
- No repeating groups
- Each cell contains single value

### 2nd Normal Form (2NF)
- Meet 1NF requirements
- No partial dependencies

### 3rd Normal Form (3NF)
- Meet 2NF requirements
- No transitive dependencies

## Best Practices
1. Use meaningful table/column names
2. Define primary keys for all tables
3. Use foreign keys for relationships
4. Create indexes for frequently queried columns
5. Avoid storing calculated values
6. Use appropriate data types`
      },
      { type: "flashcard" as const, title: "SQL Commands", text: "Practice common SQL operations" },
    ],
    iconColor: "#336791",
  },
  {
    title: "Advanced Mathematics for CS",
    description: "Strengthen your mathematical foundations. Cover linear algebra, calculus, probability, and discrete mathematics essential for computer science.",
    level: "advanced",
    tags: ["math", "cs", "theory"],
    content: [
      { 
        type: "video" as const, 
        title: "Linear Algebra Full Course", 
        description: "Complete linear algebra for machine learning",
        url: "https://www.youtube.com/watch?v=JnTa9XtvmfI"
      },
      { 
        type: "video" as const, 
        title: "Calculus for Machine Learning", 
        description: "Essential calculus concepts",
        url: "https://www.youtube.com/watch?v=WUvTyaaNkzM"
      },
      { 
        type: "note" as const, 
        title: "Linear Algebra Essentials", 
        text: `# Linear Algebra for CS

## Vectors
Ordered list of numbers representing magnitude and direction:
- Addition: [1,2] + [3,4] = [4,6]
- Scalar multiplication: 2 * [1,2] = [2,4]
- Dot product: [1,2] . [3,4] = 1*3 + 2*4 = 11

## Matrices
2D array of numbers:
\`\`\`
A = | 1 2 |
    | 3 4 |
\`\`\`

### Matrix Operations
- Addition (element-wise)
- Multiplication (row x column)
- Transpose (flip rows/columns)
- Inverse (A * A^-1 = I)

## Applications in CS
1. Graphics transformations
2. Neural network weights
3. Data compression (SVD)
4. Recommendation systems`
      },
      { 
        type: "note" as const, 
        title: "Probability Theory", 
        text: `# Probability for CS

## Basic Concepts
- **Sample Space**: All possible outcomes
- **Event**: Subset of sample space
- **Probability**: P(A) = favorable / total

## Rules
1. 0 <= P(A) <= 1
2. P(certain event) = 1
3. P(A or B) = P(A) + P(B) - P(A and B)

## Conditional Probability
P(A|B) = P(A and B) / P(B)

## Bayes' Theorem
P(A|B) = P(B|A) * P(A) / P(B)

## Applications
- Spam filtering
- Medical diagnosis
- Risk assessment
- Machine learning`
      },
      { type: "flashcard" as const, title: "Math Formulas", text: "Key formulas to remember" },
    ],
    iconColor: "#9C27B0",
  },
  {
    title: "Mobile App Development",
    description: "Create cross-platform mobile apps. Learn React Native fundamentals, state management, navigation, and deployment to app stores.",
    level: "intermediate",
    tags: ["programming", "mobile", "software"],
    content: [
      { 
        type: "video" as const, 
        title: "React Native Tutorial for Beginners", 
        description: "Build your first mobile app",
        url: "https://www.youtube.com/watch?v=0-S5a0eXPoc"
      },
      { 
        type: "video" as const, 
        title: "React Native Full Course", 
        description: "Complete React Native development course",
        url: "https://www.youtube.com/watch?v=obH0Po_RdWk"
      },
      { 
        type: "note" as const, 
        title: "React Native Fundamentals", 
        text: `# React Native Basics

## Core Components
\`\`\`jsx
import { View, Text, Image, ScrollView, TextInput } from 'react-native';

function App() {
  return (
    <View style={styles.container}>
      <Text>Hello, World!</Text>
      <Image source={{uri: 'https://...'}} />
      <TextInput placeholder="Type here..." />
    </View>
  );
}
\`\`\`

## Styling
\`\`\`jsx
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  text: {
    fontSize: 18,
    color: '#333',
  },
});
\`\`\`

## Key Differences from React Web
- No HTML elements (use RN components)
- StyleSheet instead of CSS
- Flexbox is default layout
- Platform-specific code possible`
      },
      { 
        type: "note" as const, 
        title: "Navigation in React Native", 
        text: `# React Navigation

## Setup
\`\`\`jsx
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';

const Stack = createStackNavigator();

function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen name="Details" component={DetailsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
\`\`\`

## Navigation Methods
\`\`\`jsx
// Navigate to screen
navigation.navigate('Details');

// Pass parameters
navigation.navigate('Details', { itemId: 42 });

// Go back
navigation.goBack();
\`\`\``
      },
      { type: "flashcard" as const, title: "React Native Quiz", text: "Test your mobile development knowledge" },
    ],
    iconColor: "#61DAFB",
  },
  {
    title: "Cybersecurity Fundamentals",
    description: "Protect systems and data from threats. Understand encryption, network security, ethical hacking, and security best practices.",
    level: "intermediate",
    tags: ["security", "cs", "programming"],
    content: [
      { 
        type: "video" as const, 
        title: "Cybersecurity Full Course", 
        description: "Complete introduction to cybersecurity",
        url: "https://www.youtube.com/watch?v=U_P23SqJaDc"
      },
      { 
        type: "video" as const, 
        title: "Ethical Hacking Course", 
        description: "Learn ethical hacking fundamentals",
        url: "https://www.youtube.com/watch?v=3Kq1MIfTWCE"
      },
      { 
        type: "note" as const, 
        title: "Security Fundamentals", 
        text: `# Cybersecurity Basics

## CIA Triad
1. **Confidentiality**: Protect data from unauthorized access
2. **Integrity**: Ensure data is not altered
3. **Availability**: Ensure systems are accessible

## Common Threats
- **Malware**: Viruses, worms, trojans, ransomware
- **Phishing**: Fraudulent emails/websites
- **SQL Injection**: Malicious database queries
- **XSS**: Cross-site scripting attacks
- **DDoS**: Distributed denial of service

## Defense Strategies
1. Use strong passwords
2. Enable multi-factor authentication
3. Keep software updated
4. Use firewalls and antivirus
5. Encrypt sensitive data
6. Regular security audits`
      },
      { 
        type: "note" as const, 
        title: "Encryption Methods", 
        text: `# Cryptography

## Symmetric Encryption
Same key for encryption and decryption:
- AES (Advanced Encryption Standard)
- DES (Data Encryption Standard)
- Fast but key distribution is challenging

## Asymmetric Encryption
Public/private key pairs:
- RSA
- ECC (Elliptic Curve Cryptography)
- Slower but solves key distribution

## Hashing
One-way transformation:
- MD5 (deprecated)
- SHA-256
- bcrypt (for passwords)

## HTTPS/TLS
Secure communication protocol:
1. Client requests secure connection
2. Server sends certificate
3. Key exchange using asymmetric crypto
4. Data encrypted with symmetric key`
      },
      { type: "flashcard" as const, title: "Security Terms", text: "Key security vocabulary" },
    ],
    iconColor: "#F44336",
  },
  {
    title: "Cloud Computing with AWS",
    description: "Master cloud infrastructure. Learn AWS services including EC2, S3, Lambda, and best practices for scalable cloud architecture.",
    level: "intermediate",
    tags: ["cloud", "programming", "software"],
    content: [
      { 
        type: "video" as const, 
        title: "AWS Certified Cloud Practitioner Course", 
        description: "Complete AWS fundamentals course",
        url: "https://www.youtube.com/watch?v=SOTamWNgDKc"
      },
      { 
        type: "video" as const, 
        title: "AWS Lambda Tutorial", 
        description: "Serverless computing with Lambda",
        url: "https://www.youtube.com/watch?v=eOBq__h4OJ4"
      },
      { 
        type: "note" as const, 
        title: "AWS Core Services", 
        text: `# Essential AWS Services

## Compute
- **EC2**: Virtual servers in the cloud
- **Lambda**: Serverless functions
- **ECS/EKS**: Container orchestration

## Storage
- **S3**: Object storage (files, images)
- **EBS**: Block storage for EC2
- **Glacier**: Archive storage

## Database
- **RDS**: Managed relational databases
- **DynamoDB**: NoSQL database
- **ElastiCache**: In-memory caching

## Networking
- **VPC**: Virtual private cloud
- **Route 53**: DNS service
- **CloudFront**: CDN

## Security
- **IAM**: Identity and access management
- **KMS**: Key management
- **WAF**: Web application firewall`
      },
      { 
        type: "note" as const, 
        title: "Serverless Architecture", 
        text: `# Serverless with AWS

## Benefits
1. No server management
2. Pay per execution
3. Auto-scaling
4. High availability

## Lambda Function
\`\`\`javascript
exports.handler = async (event) => {
    const name = event.name || 'World';
    return {
        statusCode: 200,
        body: JSON.stringify({
            message: \`Hello, \${name}!\`
        })
    };
};
\`\`\`

## Common Patterns
- API Gateway + Lambda
- S3 event triggers
- DynamoDB streams
- Scheduled tasks (CloudWatch Events)

## Best Practices
1. Keep functions small and focused
2. Use environment variables
3. Set appropriate timeouts
4. Implement proper error handling`
      },
    ],
    iconColor: "#FF9900",
  },
  {
    title: "Algorithms & Data Structures",
    description: "Solve complex problems efficiently. Master arrays, trees, graphs, sorting, searching, and algorithm design techniques.",
    level: "intermediate",
    tags: ["cs", "programming", "theory", "math"],
    content: [
      { 
        type: "video" as const, 
        title: "Data Structures Full Course", 
        description: "Complete data structures tutorial",
        url: "https://www.youtube.com/watch?v=RBSGKlAvoiM"
      },
      { 
        type: "video" as const, 
        title: "Algorithms Course", 
        description: "Learn essential algorithms",
        url: "https://www.youtube.com/watch?v=8hly31xKli0"
      },
      { 
        type: "note" as const, 
        title: "Big O Notation", 
        text: `# Algorithm Complexity

## What is Big O?
Describes how algorithm performance scales with input size.

## Common Complexities
| Notation | Name | Example |
|----------|------|---------|
| O(1) | Constant | Array access |
| O(log n) | Logarithmic | Binary search |
| O(n) | Linear | Simple loop |
| O(n log n) | Linearithmic | Merge sort |
| O(n^2) | Quadratic | Nested loops |
| O(2^n) | Exponential | Recursive Fibonacci |

## Tips for Analysis
1. Drop constants: O(2n) = O(n)
2. Drop lower terms: O(n^2 + n) = O(n^2)
3. Consider worst case
4. Focus on dominant operations`
      },
      { 
        type: "note" as const, 
        title: "Essential Data Structures", 
        text: `# Data Structures Guide

## Arrays
- Fixed size, contiguous memory
- O(1) access by index
- O(n) insertion/deletion

## Linked Lists
- Dynamic size, scattered memory
- O(n) access
- O(1) insertion/deletion at known position

## Stacks (LIFO)
- Push: Add to top
- Pop: Remove from top
- Use: Undo, recursion, parsing

## Queues (FIFO)
- Enqueue: Add to back
- Dequeue: Remove from front
- Use: BFS, scheduling, buffers

## Trees
- Hierarchical structure
- Binary tree: Max 2 children
- BST: Left < Parent < Right

## Hash Tables
- Key-value pairs
- O(1) average access
- Handles collisions`
      },
      { type: "flashcard" as const, title: "Algorithm Patterns", text: "Recognize common problem patterns" },
    ],
    iconColor: "#673AB7",
  },
];

async function retryOperation<T>(operation: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
  for (let i = 0; i < retries; i++) {
    try {
      return await operation();
    } catch (error) {
      if (i === retries - 1) throw error;
      console.log(`Retry ${i + 1}/${retries} after error, waiting ${delay}ms...`);
      await new Promise(resolve => setTimeout(resolve, delay));
    }
  }
  throw new Error("All retries failed");
}

export async function seedDatabase() {
  try {
    // Don't block server startup on seed failure - just log and continue
    const existingCourses = await retryOperation(
      () => db.select().from(courses),
      1,  // Only try once to avoid delays
      1000
    );
    
    if (existingCourses.length === 0) {
      console.log("Seeding database with courses...");
      
      for (const course of seedCourses) {
        await db.insert(courses).values(course);
      }
      
      console.log(`Successfully seeded ${seedCourses.length} courses`);
    } else {
      console.log(`Database already has ${existingCourses.length} courses, skipping seed`);
    }
  } catch (error) {
    console.warn("Seed operation failed (database may not be initialized yet):", (error as Error).message);
    console.log("Server continuing without seed data - database initialization will happen on first request");
  }
}
