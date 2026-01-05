# Setup Instructions

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   Create a `.env` file in the root directory with:
   ```
   DATABASE_URL="file:./dev.db"
   NEXTAUTH_URL="http://localhost:3000"
   NEXTAUTH_SECRET="your-random-secret-key-here"
   ```
   
   To generate a secure `NEXTAUTH_SECRET`, you can run:
   ```bash
   openssl rand -base64 32
   ```

3. **Initialize the database:**
   ```bash
   npx prisma generate
   npx prisma migrate dev --name init
   ```

4. **Start the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## First Steps

1. Sign up for a new account
2. Create your first droplet
3. Start tracking your research outreach!

## Troubleshooting

- If you get database errors, make sure you've run `npx prisma migrate dev`
- If authentication doesn't work, check that `NEXTAUTH_SECRET` is set in your `.env` file
- Clear your browser cache if you encounter session issues

