# LearnTech - Production Deployment Guide

## 🚀 Deployment Instructions

### 1. Environment Setup

1. Copy the example environment file:
   ```bash
   cp env.example .env
   ```

2. Update `.env` with your production values:
   ```env
   VITE_INSFORGE_BASE_URL=https://nh7umfyf.us-east.insforge.app
   VITE_INSFORGE_ANON_KEY=ik_16aca514aeade4119f91cab6cb46ca3a
   ```

### 2. Vercel Deployment

#### Automatic Deployment
1. Push your code to GitHub/GitLab
2. Connect your repository to Vercel
3. Vercel will automatically detect it's a Vite + React project

#### Manual Deployment
1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Add environment variables in Vercel dashboard:
   - `VITE_INSFORGE_BASE_URL`: `https://nh7umfyf.us-east.insforge.app`
   - `VITE_INSFORGE_ANON_KEY`: `ik_16aca514aeade4119f91cab6cb46ca3a`

3. Deploy:
   ```bash
   vercel --prod
   ```

### 3. Build & Test Locally

```bash
# Install dependencies
npm install

# Build for production
npm run build

# Preview production build
npm run preview
```

### 4. Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `VITE_INSFORGE_BASE_URL` | InsForge backend URL | ✅ |
| `VITE_INSFORGE_ANON_KEY` | InsForge anonymous key | ✅ |

### 5. CORS & Security

- ✅ All API calls use HTTPS
- ✅ No hardcoded credentials in frontend
- ✅ Environment variables properly configured
- ✅ Mixed content issues prevented

### 6. Production Checklist

- [ ] Environment variables set in Vercel dashboard
- [ ] `.env` file added to `.gitignore` (already done)
- [ ] Test all API endpoints in production
- [ ] Verify authentication flow
- [ ] Check file uploads to InsForge storage
- [ ] Test AI functionality

### 7. Troubleshooting

#### Common Issues:
1. **API calls failing**: Check environment variables in Vercel dashboard
2. **CORS errors**: Ensure all URLs use HTTPS
3. **Build errors**: Verify all environment variables are prefixed with `VITE_`

#### Debug Commands:
```bash
# Check build
npm run build

# Check environment variables
npm run dev -- --debug
```

## 🌐 Live URL

After deployment, your app will be available at:
- Primary: `https://your-app.vercel.app`
- Custom domain: Configure in Vercel dashboard

## 📊 Monitoring

Monitor your InsForge backend at:
- Dashboard: `https://insforge.dev`
- API Base: `https://nh7umfyf.us-east.insforge.app`

## 🔧 Support

For issues:
1. Check Vercel deployment logs
2. Verify InsForge backend status
3. Review environment variable configuration
