import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Shield, Eye, Lock, Database, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroBackground from '@/assets/hero-background.jpg';

export default function PrivacyPolicy() {
  return (
    <div 
      className="min-h-screen"
      style={{
        backgroundImage: `url(${heroBackground})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" />
      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Button asChild variant="ghost" className="text-foreground hover:bg-white/10">
            <Link to="/">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to App
            </Link>
          </Button>
        </div>

        <Card className="glass border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2 text-2xl text-foreground">
              <Shield className="h-6 w-6" />
              <span>Privacy Policy</span>
            </CardTitle>
            <p className="text-muted-foreground">
              Effective Date: September 30, 2025 | Last Updated: September 30, 2025
            </p>
          </CardHeader>
          <CardContent className="space-y-6 text-foreground/90">
            <section>
              <h2 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <Eye className="h-5 w-5" />
                <span>Information We Collect</span>
              </h2>
              <div className="space-y-2 text-sm">
                <p><strong>Account Information:</strong> Email address, full name, and profile picture (when you sign up)</p>
                <p><strong>Financial Data:</strong> Expense records, income entries, budget goals, and spending categories</p>
                <p><strong>Personal Settings:</strong> Age, monthly budget preferences, currency selection, and personalization options</p>
                <p><strong>Usage Data:</strong> App interactions, feature usage, and performance analytics (anonymized)</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <Database className="h-5 w-5" />
                <span>How We Use Your Information</span>
              </h2>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li>Provide and maintain your personal expense tracking service</li>
                <li>Generate financial insights, reports, and budget recommendations</li>
                <li>Sync your data across devices for seamless offline/online experience</li>
                <li>Send important account notifications and security alerts</li>
                <li>Improve app performance and develop new features</li>
                <li>Ensure data security and prevent unauthorized access</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <Lock className="h-5 w-5" />
                <span>Data Security & Storage</span>
              </h2>
              <div className="space-y-2 text-sm">
                <p><strong>Encryption:</strong> All financial data is encrypted in transit and at rest using industry-standard protocols</p>
                <p><strong>Access Control:</strong> Your data is protected by Row Level Security (RLS) - only you can access your information</p>
                <p><strong>Infrastructure:</strong> Hosted on Supabase with enterprise-grade security and compliance certifications</p>
                <p><strong>Offline Storage:</strong> Local app data is encrypted and automatically syncs when connection is restored</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Data Sharing & Third Parties</h2>
              <div className="space-y-2 text-sm">
                <p><strong>We DO NOT sell your personal or financial data to third parties.</strong></p>
                <p><strong>Google OAuth:</strong> When you sign in with Google, we only receive your email and name</p>
                <p><strong>Analytics:</strong> We use anonymized usage data to improve the app (no personal financial details)</p>
                <p><strong>Legal Compliance:</strong> We may disclose data only when required by law or to protect user safety</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Your Rights & Controls</h2>
              <ul className="list-disc list-inside space-y-1 text-sm">
                <li><strong>Access:</strong> View all your stored data through the app settings</li>
                <li><strong>Correction:</strong> Update or correct any personal information</li>
                <li><strong>Deletion:</strong> Delete your account and all associated data at any time</li>
                <li><strong>Export:</strong> Download your financial data in standard formats</li>
                <li><strong>Opt-out:</strong> Disable analytics and non-essential data collection</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">Data Retention</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Active Accounts:</strong> Data retained while your account is active</p>
                <p><strong>Account Deletion:</strong> All personal data permanently deleted within 30 days</p>
                <p><strong>Backups:</strong> Encrypted backups retained for 90 days for recovery purposes</p>
                <p><strong>Legal Requirements:</strong> Some data may be retained longer if required by law</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <Mail className="h-5 w-5" />
                <span>Contact Us</span>
              </h2>
              <div className="space-y-2 text-sm">
                <p>If you have questions about this Privacy Policy or your personal data:</p>
                <p><strong>Email:</strong> privacy@cozycentskeeper.com</p>
                <p><strong>Data Protection Officer:</strong> dpo@cozycentskeeper.com</p>
                <p><strong>Address:</strong> [Your Company Address]</p>
              </div>
            </section>

            <section className="border-t border-white/10 pt-4">
              <h2 className="text-lg font-semibold mb-2">Updates to This Policy</h2>
              <p className="text-sm">
                We may update this Privacy Policy periodically. We'll notify you of significant changes 
                through the app or via email. Your continued use of Cozy Cents Keeper constitutes 
                acceptance of any updates.
              </p>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}