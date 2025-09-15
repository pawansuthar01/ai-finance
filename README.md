# AI Personal Finance Coach

**Tagline:** "Apna khud ka AI financial dost"

A comprehensive AI-powered personal finance application built for Indian users, providing personalized financial advice, budget planning, investment guidance, and more.

## 🚀 Features

### Core Financial Tools

- **Budget Planner**: AI-powered personalized budget recommendations with 50-30-20 rule
- **EMI Calculator**: Precise loan calculations with detailed amortization schedules
- **AI Financial Chat**: Real-time conversational interface with context-aware responses
- **Financial Goals Tracker**: Set, track, and achieve financial milestones
- **Expense Tracker**: Categorize and analyze daily expenses with smart insights
- **Investment Advisor**: Risk assessment and personalized portfolio recommendations
- **Credit Score Improvement**: Actionable strategies to boost credit health
- **Tax Calculator**: Indian tax calculations with optimization strategies

### AI Integration

- **OpenAI GPT-4** powered financial advice
- **Hindi-English code-mixing** for better user connection
- **Conservative approach** with proper risk disclaimers
- **Context-aware responses** based on user profile
- **Structured JSON responses** with summaries and action points

### User Experience

- **Demo Mode**: Full functionality without signup required
- **Firebase Authentication**: Google OAuth integration
- **Responsive Design**: Mobile-first approach (320px to 1920px)
- **Smooth Animations**: Framer Motion powered interactions
- **Dark/Light Theme**: System preference support

## 🛠️ Technology Stack

### Frontend

- **Next.js 14+** with App Router
- **TypeScript** for type safety
- **Tailwind CSS** with custom design system
- **shadcn/ui** component library
- **Framer Motion** for animations
- **React Query** for state management
- **Recharts** for data visualization

### Backend Integration

- **Firebase** for authentication and data
- **OpenAI API** for AI-powered advice
- **Axios** with interceptors for API communication

### Development Tools

- **ESLint** with Airbnb configuration
- **Prettier** for code formatting
- **TypeScript** strict mode
- **Responsive design** utilities

## 📦 Installation & Setup

### Prerequisites

- Node.js 18+
- npm or yarn
- Firebase project (optional for demo)
- OpenAI API key (optional for demo)

### Quick Start

1. **Clone the repository**

```bash
git clone https://github.com/pawansuthar01/ai-finance.git
cd ai-finance
```

2. **Install dependencies**

```bash
npm install
```

3. **Environment Setup**

```bash
cp .env.local.example .env.local
```

4. **Configure Environment Variables** (Optional for demo)

```env
# Firebase Configuration (Optional)
NEXT_PUBLIC_FIREBASE_API_KEY=your_firebase_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id

#GROQ_API_KEY API (for gpt)


NEXT_PUBLIC_GROQ_API_KEY=sk-your_GROQ_API_KEY
# Demo Mode (Enabled by default)
NEXT_PUBLIC_DEMO_MODE_ENABLED=true
```

5. **Start Development Server**

```bash
npm run dev
```

6. **Open Application**
   Navigate to `http://localhost:3000`

### Demo Mode

The application works fully in demo mode without any external API keys:

- Pre-loaded sample financial data
- Mock AI responses for all features
- Full functionality for testing and evaluation
- No signup required

## 🎯 Usage Guide

### For Judges/Evaluators

1. **Quick Demo Access**
   - Visit the homepage
   - Click "Try Demo" button
   - Explore all features with pre-loaded data

2. **Feature Testing**
   - **Budget Planner**: Test with different income levels
   - **EMI Calculator**: Try various loan scenarios
   - **AI Chat**: Ask financial questions
   - **Goals Tracker**: Add and track financial goals
   - **Investment Advisor**: Complete risk assessment

3. **Mobile Testing**
   - Responsive design works on all screen sizes
   - Touch-friendly interface
   - PWA capabilities

### For Users

1. **Sign Up Options**
   - Google OAuth authentication
   - Anonymous demo mode
   - Persistent session management

2. **Getting Started**
   - Complete your financial profile
   - Set up your first budget
   - Add financial goals
   - Start chatting with AI advisor

## 🏗️ Project Structure

```
├── app/                    # Next.js app directory
│   ├── dashboard/         # Dashboard pages
│   ├── auth/             # Authentication pages
│   └── globals.css       # Global styles
├── components/           # React components
│   ├── ui/              # shadcn/ui components
│   ├── dashboard/       # Dashboard components
│   ├── budget/          # Budget planner
│   ├── emi/             # EMI calculator
│   ├── chat/            # AI chat interface
│   ├── goals/           # Goals tracker
│   ├── expenses/        # Expense tracker
│   ├── investments/     # Investment advisor
│   ├── credit/          # Credit score improvement
│   └── tax/             # Tax calculator
├── lib/                 # Utility libraries
│   ├── auth.ts          # Authentication logic
│   ├── firebase.ts      # Firebase configuration
│   ├── openai.ts        # OpenAI integration
│   ├── financial-calculations.ts # Financial formulas
│   └── demo-data.ts     # Demo data for testing
        more....
└── public/              # Static assets
```

## 🧪 Testing

### Manual Testing Checklist

- [ ] Landing page loads correctly
- [ ] Demo mode activation works
- [ ] All dashboard features accessible
- [ ] Budget planner calculations accurate
- [ ] EMI calculator with amortization
- [ ] AI chat responses generated
- [ ] Goals tracker functionality
- [ ] Expense categorization
- [ ] Investment recommendations
- [ ] Credit score analysis
- [ ] Tax calculations correct
- [ ] Responsive design on mobile
- [ ] Authentication flow (if configured)

### Test Data

The application includes comprehensive demo data:

- Sample user profile (28-year-old software engineer)
- 3 months of expense history
- Pre-configured financial goals
- Investment portfolio data
- Credit score information
- Chat conversation history

## 🚀 Deployment

### Vercel Deployment (Recommended)

1. **Connect Repository**
   - Import project to Vercel
   - Configure environment variables
   - Deploy automatically

2. **Environment Variables**
   - Add all required environment variables
   - Enable demo mode for public access

3. **Custom Domain** (Optional)
   - Configure custom domain
   - SSL automatically handled

### Manual Deployment

1. **Build Application**

```bash
npm run build
```

2. **Export Static Files**

```bash
npm run export
```

3. **Deploy to Hosting**
   - Upload `out/` directory to hosting provider
   - Configure routing for SPA

## 🔧 Configuration

### Firebase Setup (Optional)

1. Create Firebase project
2. Enable Authentication with Google provider
3. Configure Firestore database
4. Add configuration to environment variables

### OpenAI Setup (Optional)

1. Get OpenAI API key
2. Add to environment variables
3. Configure usage limits

### Demo Mode Configuration

- Enabled by default
- Works without external APIs
- Full feature functionality
- Pre-loaded realistic data

## 📊 Features Deep Dive

### Budget Planner

- **50-30-20 Rule**: Automatic budget allocation
- **AI Recommendations**: Personalized advice based on spending
- **Visual Analytics**: Charts and graphs for spending patterns
- **Export Functionality**: Download budget reports

### EMI Calculator

- **Accurate Calculations**: Principal, interest, and EMI
- **Amortization Schedule**: Month-by-month breakdown
- **Comparison Tool**: Different loan scenarios
- **Visual Charts**: Payment breakdown over time

### AI Financial Chat

- **Natural Language**: Ask questions in Hindi-English mix
- **Context Awareness**: Remembers conversation history
- **Structured Responses**: Summary, action points, disclaimers
- **Quick Questions**: Pre-defined common queries

### Investment Advisor

- **Risk Assessment**: Comprehensive questionnaire
- **Portfolio Recommendations**: Based on risk profile
- **SIP Calculations**: Systematic investment planning
- **Rebalancing Advice**: Portfolio optimization

### Tax Calculator

- **Indian Tax Slabs**: FY 2023-24 calculations
- **Regime Comparison**: Old vs New tax regime
- **Deduction Optimization**: Section 80C, 80D, HRA
- **Tax Planning**: Strategies to minimize liability

## 🤝 Contributing

### Development Guidelines

1. Follow TypeScript strict mode
2. Use ESLint and Prettier configurations
3. Write meaningful commit messages
4. Test on multiple screen sizes
5. Ensure accessibility compliance

### Code Style

- Use functional components with hooks
- Implement proper error boundaries
- Follow responsive design principles
- Use semantic HTML elements
- Optimize for performance

## 📄 License

© 2025 AI Finnovators. All rights reserved.

This project is proprietary. Unauthorized copying, modification, or distribution is prohibited without express written consent.

## 🆘 Support

### Common Issues

1. **Demo Mode Not Working**
   - Ensure `NEXT_PUBLIC_DEMO_MODE_ENABLED=true`
   - Clear browser cache and reload

2. **AI Responses Not Generated**
   - Demo mode provides mock responses
   - Check OpenAI API key if using real API

3. **Authentication Issues**
   - Firebase configuration required for real auth
   - Demo mode works without authentication

4. **Mobile Display Issues**
   - Application is mobile-first responsive
   - Test on various screen sizes

### Contact Information

- **Email**: mail@pawansuthar.in
- **Documentation**: Comprehensive README and inline comments
- **Demo**: Fully functional demo mode available

## 🎉 Acknowledgments

- **OpenAI** for API
- **Firebase** for authentication and database
- **Vercel** for hosting platform
- **shadcn/ui** for component library
- **Tailwind CSS** for styling system
- **Framer Motion** for animations

---

**Built with ❤️ pawan kumar.**
