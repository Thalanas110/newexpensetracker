import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowLeft, FileText, Shield, AlertTriangle, CreditCard, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroBackground from '@/assets/hero-background.jpg';

export default function TermsOfService() {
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
              <FileText className="h-6 w-6" />
              <span>Terms of Service</span>
            </CardTitle>
            <p className="text-muted-foreground">
              Effective Date: September 30, 2025 | Last Updated: September 30, 2025
            </p>
          </CardHeader>
          <CardContent className="space-y-6 text-foreground/90">
            <section>
              <h2 className="text-xl font-semibold mb-3">1. Acceptance of Terms</h2>
              <p className="text-sm">
                By accessing and using Cozy Cents Keeper ("the Service"), you accept and agree to be bound by 
                these Terms of Service ("Terms"). If you do not agree to these Terms, please do not use the Service.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <Users className="h-5 w-5" />
                <span>2. Service Description</span>
              </h2>
              <div className="space-y-2 text-sm">
                <p>Cozy Cents Keeper is a personal finance management application that provides:</p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Expense tracking and categorization</li>
                  <li>Budget planning and goal setting</li>
                  <li>Financial insights and analytics</li>
                  <li>Offline functionality with cloud synchronization</li>
                  <li>Secure data storage and access across devices</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">3. User Accounts & Responsibilities</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Account Creation:</strong> You must provide accurate information when creating your account.</p>
                <p><strong>Security:</strong> You are responsible for maintaining the confidentiality of your account credentials.</p>
                <p><strong>Authorized Use:</strong> Your account is for personal use only. Sharing accounts is prohibited.</p>
                <p><strong>Data Accuracy:</strong> You are responsible for the accuracy of financial data you input.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5" />
                <span>4. Prohibited Uses</span>
              </h2>
              <div className="text-sm">
                <p>You agree NOT to use the Service to:</p>
                <ul className="list-disc list-inside space-y-1 ml-4 mt-2">
                  <li>Track illegal financial activities or money laundering</li>
                  <li>Input false or misleading financial information deliberately</li>
                  <li>Attempt to hack, reverse engineer, or compromise the Service</li>
                  <li>Share your account with unauthorized parties</li>
                  <li>Violate any applicable laws or regulations</li>
                  <li>Upload malicious content or attempt to distribute viruses</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>5. Data Security & Privacy</span>
              </h2>
              <div className="space-y-2 text-sm">
                <p><strong>Data Protection:</strong> We implement industry-standard security measures to protect your financial data.</p>
                <p><strong>Privacy Policy:</strong> Your data usage is governed by our Privacy Policy, incorporated by reference.</p>
                <p><strong>Backup & Recovery:</strong> We maintain secure backups, but you should also keep personal records.</p>
                <p><strong>No Bank Access:</strong> We do not access your actual bank accounts or financial institutions.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3 flex items-center space-x-2">
                <CreditCard className="h-5 w-5" />
                <span>6. Financial Disclaimers</span>
              </h2>
              <div className="space-y-2 text-sm">
                <p><strong>Not Financial Advice:</strong> The Service provides tools and insights but does not constitute financial advice.</p>
                <p><strong>Personal Responsibility:</strong> All financial decisions remain your responsibility.</p>
                <p><strong>Accuracy:</strong> While we strive for accuracy, we cannot guarantee error-free calculations or recommendations.</p>
                <p><strong>Third-Party Data:</strong> We are not responsible for the accuracy of any imported financial data.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">7. Service Availability</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Uptime:</strong> We strive for high availability but cannot guarantee 100% uptime.</p>
                <p><strong>Maintenance:</strong> Scheduled maintenance may temporarily interrupt service.</p>
                <p><strong>Offline Mode:</strong> Core features remain available offline with automatic sync when connected.</p>
                <p><strong>Updates:</strong> We may update the Service to improve functionality and security.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">8. Intellectual Property</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Our Rights:</strong> The Service, its design, and functionality are our intellectual property.</p>
                <p><strong>Your Data:</strong> You retain ownership of your personal financial data.</p>
                <p><strong>License:</strong> We grant you a limited, non-exclusive license to use the Service.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">9. Limitation of Liability</h2>
              <div className="space-y-2 text-sm">
                <p>
                  TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT, 
                  INCIDENTAL, SPECIAL, OR CONSEQUENTIAL DAMAGES, INCLUDING BUT NOT LIMITED TO FINANCIAL 
                  LOSSES ARISING FROM:
                </p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Use or inability to use the Service</li>
                  <li>Data loss or corruption</li>
                  <li>Financial decisions made based on Service insights</li>
                  <li>Unauthorized access to your account</li>
                </ul>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">10. Account Termination</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Your Right:</strong> You may delete your account at any time through the app settings.</p>
                <p><strong>Our Right:</strong> We may suspend or terminate accounts that violate these Terms.</p>
                <p><strong>Data Deletion:</strong> Upon termination, your data will be deleted according to our Privacy Policy.</p>
                <p><strong>Backup Period:</strong> We may retain encrypted backups for up to 90 days for recovery purposes.</p>
              </div>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">11. Changes to Terms</h2>
              <p className="text-sm">
                We may modify these Terms at any time. Significant changes will be communicated through the app or via email. 
                Continued use of the Service after changes constitutes acceptance of the new Terms.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold mb-3">12. Governing Law & Disputes</h2>
              <div className="space-y-2 text-sm">
                <p><strong>Jurisdiction:</strong> These Terms are governed by [Your Jurisdiction] law.</p>
                <p><strong>Dispute Resolution:</strong> We encourage resolving disputes through direct communication first.</p>
                <p><strong>Legal Venue:</strong> Any legal proceedings shall be conducted in [Your Jurisdiction] courts.</p>
              </div>
            </section>

            <section className="border-t border-white/10 pt-4">
              <h2 className="text-lg font-semibold mb-2">Contact Information</h2>
              <div className="space-y-1 text-sm">
                <p><strong>Email:</strong> legal@cozycentskeeper.com</p>
                <p><strong>Support:</strong> support@cozycentskeeper.com</p>
                <p><strong>Address:</strong> [Your Company Address]</p>
              </div>
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}