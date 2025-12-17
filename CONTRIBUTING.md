# Contributing to Smart Parking Management System

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment for all contributors.

---

## Getting Started

### 1. Fork the Repository

Click the "Fork" button on GitHub to create your own copy of the repository.

### 2. Clone Your Fork

```bash
git clone https://github.com/YOUR_USERNAME/smart-parking.git
cd smart-parking
```

### 3. Add Upstream Remote

```bash
git remote add upstream https://github.com/ORIGINAL_OWNER/smart-parking.git
```

### 4. Create a Branch

```bash
git checkout -b feature/your-feature-name
```

---

## Development Workflow

### 1. Install Dependencies

```bash
# Backend
cd backend && npm install

# Frontend
cd frontend && npm install
```

### 2. Set Up Environment

```bash
# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env

# Edit with your local configuration
```

### 3. Run Development Servers

```bash
# Backend (in backend directory)
npm run dev

# Frontend (in frontend directory)
npm run dev
```

---

## Coding Standards

### JavaScript Style Guide

We follow the **Google JavaScript Style Guide** with some modifications:

#### Naming Conventions

```javascript
// Variables and functions: camelCase
const userName = 'John';
function getUserData() {}

// Classes: PascalCase
class ParkingLot {}

// Constants: UPPER_SNAKE_CASE
const MAX_SLOTS = 100;

// Private methods: underscore prefix
_privateMethod() {}
```

#### Code Formatting

- **Indentation:** 2 spaces
- **Quotes:** Single quotes for strings
- **Semicolons:** Always use semicolons
- **Line Length:** Maximum 100 characters

#### Example

```javascript
// Good
const fetchUserData = async (userId) => {
  try {
    const response = await api.get(`/users/${userId}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching user:', error);
    throw error;
  }
};

// Bad
const fetchUserData=async(userId)=>{
try{
const response=await api.get("/users/"+userId)
return response.data
}catch(error){
console.error("Error fetching user:",error)
throw error
}}
```

### React/JSX Guidelines

```jsx
// Component naming: PascalCase
const ParkingSlot = ({ slot, onSelect }) => {
  // Hooks at the top
  const [isHovered, setIsHovered] = useState(false);
  
  // Event handlers
  const handleClick = () => {
    onSelect(slot);
  };
  
  // Render
  return (
    <div 
      className="parking-slot"
      onClick={handleClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {slot.slot_number}
    </div>
  );
};
```

---

## Commit Message Guidelines

We follow the **Conventional Commits** specification:

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Examples

```bash
feat(auth): add JWT token refresh mechanism

fix(booking): resolve slot availability race condition

docs(readme): update installation instructions

style(css): improve parking map layout

refactor(api): optimize database queries

test(auth): add unit tests for login endpoint
```

---

## Pull Request Process

### 1. Update Your Branch

```bash
git fetch upstream
git rebase upstream/main
```

### 2. Run Tests

```bash
# Backend tests
cd backend && npm test

# Frontend tests
cd frontend && npm test

# Linting
npm run lint
```

### 3. Push to Your Fork

```bash
git push origin feature/your-feature-name
```

### 4. Create Pull Request

1. Go to your fork on GitHub
2. Click "New Pull Request"
3. Select your feature branch
4. Fill in the PR template:

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Screenshots (if applicable)
Add screenshots here

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added for complex code
- [ ] Documentation updated
- [ ] No new warnings
```

### 5. Code Review

- Address reviewer feedback
- Make requested changes
- Push updates to your branch

---

## Testing Guidelines

### Unit Tests

```javascript
// backend/tests/unit/example.test.js
describe('UserService', () => {
  it('should create a new user', async () => {
    const userData = {
      email: 'test@example.com',
      password: 'password123'
    };
    
    const user = await UserService.create(userData);
    
    expect(user).toHaveProperty('user_id');
    expect(user.email).toBe(userData.email);
  });
});
```

### Integration Tests

```javascript
// backend/tests/integration/auth.test.js
describe('POST /api/auth/login', () => {
  it('should login with valid credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'driver@parking.com',
        password: 'driver123'
      });
    
    expect(response.status).toBe(200);
    expect(response.body).toHaveProperty('token');
  });
});
```

---

## Documentation

### Code Comments

```javascript
/**
 * Calculates the total parking fee based on duration
 * @param {Date} startTime - Parking start time
 * @param {Date} endTime - Parking end time
 * @param {number} hourlyRate - Rate per hour
 * @returns {number} Total fee in dollars
 */
function calculateParkingFee(startTime, endTime, hourlyRate) {
  const hours = (endTime - startTime) / (1000 * 60 * 60);
  return Math.ceil(hours) * hourlyRate;
}
```

### README Updates

When adding new features, update the relevant README files:
- Main README.md
- Backend README.md
- Frontend README.md

---

## Issue Reporting

### Bug Reports

Use the bug report template:

```markdown
**Describe the bug**
A clear description of the bug

**To Reproduce**
Steps to reproduce:
1. Go to '...'
2. Click on '...'
3. See error

**Expected behavior**
What should happen

**Screenshots**
If applicable

**Environment**
- OS: [e.g., Windows 10]
- Browser: [e.g., Chrome 96]
- Version: [e.g., 1.0.0]
```

### Feature Requests

```markdown
**Is your feature request related to a problem?**
Description of the problem

**Describe the solution**
How you'd like it to work

**Additional context**
Any other information
```

---

## Questions?

- Open a [GitHub Discussion](https://github.com/OWNER/smart-parking/discussions)
- Email: dev@smartparking.com

---

## License

By contributing, you agree that your contributions will be licensed under the MIT License.
