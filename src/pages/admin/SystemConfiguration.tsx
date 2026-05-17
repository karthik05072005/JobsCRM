import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Switch } from '@/components/ui/switch';
import { 
  Settings, 
  Shield, 
  DollarSign, 
  FileText,
  Users,
  Database,
  Lock,
  Download,
  Globe,
  AlertTriangle,
  Save,
  Briefcase
} from 'lucide-react';

interface CommissionRule {
  id: string;
  bdmRole: string;
  commissionRate: number;
  minRevenue: number;
  maxRevenue: number;
}

interface LeadStage {
  id: string;
  name: string;
  description: string;
  order: number;
  color: string;
}

interface JobStatus {
  id: string;
  name: string;
  description: string;
  isActive: boolean;
}

interface MouStatus {
  id: string;
  name: string;
  description: string;
  color: string;
}

const mockCommissionRules: CommissionRule[] = [];

const mockLeadStages: LeadStage[] = [];

const mockJobStatuses: JobStatus[] = [];

const mockMouStatuses: MouStatus[] = [];

const SystemConfiguration = () => {
  const [activeTab, setActiveTab] = useState('commission');
  const [commissionRules, setCommissionRules] = useState(mockCommissionRules);
  const [leadStages, setLeadStages] = useState(mockLeadStages);
  const [jobStatuses, setJobStatuses] = useState(mockJobStatuses);
  const [mouStatuses, setMouStatuses] = useState(mockMouStatuses);

  const [pricingSettings, setPricingSettings] = useState({
    defaultCommissionRate: 5,
    minCreditPeriod: 30,
    maxCreditPeriod: 90,
    autoRenewMOU: true,
    emailNotifications: true,
    smsNotifications: false
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactorAuth: true,
    sessionTimeout: 30,
    passwordComplexity: true,
    auditLogging: true,
    dataExport: true,
    apiAccess: false
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">System Configuration</h1>
        <p className="text-muted-foreground">Configure commission rules, pricing, security, and system settings</p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="commission">Commission</TabsTrigger>
          <TabsTrigger value="pricing">Pricing</TabsTrigger>
          <TabsTrigger value="stages">Lead Stages</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
        </TabsList>

        <TabsContent value="commission">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Commission Rules
                </CardTitle>
                <CardDescription>Set commission rates based on BDM performance and revenue</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {commissionRules.map((rule) => (
                    <div key={rule.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                      <div className="flex-1">
                        <Label className="font-medium">{rule.bdmRole}</Label>
                        <p className="text-sm text-muted-foreground">
                          ₹{rule.minRevenue.toLocaleString('en-IN')} - ₹{rule.maxRevenue.toLocaleString('en-IN')}
                        </p>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Label htmlFor={`rate-${rule.id}`}>Commission %</Label>
                        <Input
                          id={`rate-${rule.id}`}
                          type="number"
                          value={rule.commissionRate}
                          onChange={(e) => {
                            const updated = commissionRules.map(r =>
                              r.id === rule.id ? { ...r, commissionRate: Number(e.target.value) } : r
                            );
                            setCommissionRules(updated);
                          }}
                          className="w-20"
                        />
                        <span>%</span>
                      </div>
                    </div>
                  ))}
                  <Button className="mt-4" onClick={() => alert('Saving commission rules')}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Commission Rules
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="pricing">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Pricing & Credit Settings
                </CardTitle>
                <CardDescription>Configure default pricing and credit period settings</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="defaultRate">Default Commission Rate (%)</Label>
                    <Input
                      id="defaultRate"
                      type="number"
                      value={pricingSettings.defaultCommissionRate}
                      onChange={(e) => setPricingSettings({...pricingSettings, defaultCommissionRate: Number(e.target.value)})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="minCredit">Minimum Credit Period (days)</Label>
                    <Input
                      id="minCredit"
                      type="number"
                      value={pricingSettings.minCreditPeriod}
                      onChange={(e) => setPricingSettings({...pricingSettings, minCreditPeriod: Number(e.target.value)})}
                    />
                  </div>
                  <div>
                    <Label htmlFor="maxCredit">Maximum Credit Period (days)</Label>
                    <Input
                      id="maxCredit"
                      type="number"
                      value={pricingSettings.maxCreditPeriod}
                      onChange={(e) => setPricingSettings({...pricingSettings, maxCreditPeriod: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Auto-renew MOU</Label>
                      <p className="text-sm text-muted-foreground">Automatically renew MOUs before expiry</p>
                    </div>
                    <Switch
                      checked={pricingSettings.autoRenewMOU}
                      onCheckedChange={(checked) => setPricingSettings({...pricingSettings, autoRenewMOU: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">Send email alerts for important events</p>
                    </div>
                    <Switch
                      checked={pricingSettings.emailNotifications}
                      onCheckedChange={(checked) => setPricingSettings({...pricingSettings, emailNotifications: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>SMS Notifications</Label>
                      <p className="text-sm text-muted-foreground">Send SMS alerts for urgent matters</p>
                    </div>
                    <Switch
                      checked={pricingSettings.smsNotifications}
                      onCheckedChange={(checked) => setPricingSettings({...pricingSettings, smsNotifications: checked})}
                    />
                  </div>
                </div>
                <Button onClick={() => alert('Saving pricing settings')}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Pricing Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="stages">
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <FileText className="w-5 h-5 mr-2" />
                    Lead Stages
                  </CardTitle>
                  <CardDescription>Configure lead pipeline stages</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {leadStages.map((stage) => (
                      <div key={stage.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                        <div 
                          className="w-4 h-4 rounded-full" 
                          style={{ backgroundColor: stage.color }}
                        />
                        <div className="flex-1">
                          <Input
                            value={stage.name}
                            onChange={(e) => {
                              const updated = leadStages.map(s =>
                                s.id === stage.id ? { ...s, name: e.target.value } : s
                              );
                              setLeadStages(updated);
                            }}
                            className="font-medium"
                          />
                          <p className="text-sm text-muted-foreground">{stage.description}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Briefcase className="w-5 h-5 mr-2" />
                    Job Statuses
                  </CardTitle>
                  <CardDescription>Manage job posting statuses</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {jobStatuses.map((status) => (
                      <div key={status.id} className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex-1">
                          <Input
                            value={status.name}
                            onChange={(e) => {
                              const updated = jobStatuses.map(s =>
                                s.id === status.id ? { ...s, name: e.target.value } : s
                              );
                              setJobStatuses(updated);
                            }}
                            className="font-medium"
                          />
                          <p className="text-sm text-muted-foreground">{status.description}</p>
                        </div>
                        <Switch
                          checked={status.isActive}
                          onCheckedChange={(checked) => {
                            const updated = jobStatuses.map(s =>
                              s.id === status.id ? { ...s, isActive: checked } : s
                            );
                            setJobStatuses(updated);
                          }}
                        />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="security">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Shield className="w-5 h-5 mr-2" />
                  Security Settings
                </CardTitle>
                <CardDescription>Configure system security and access controls</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="sessionTimeout">Session Timeout (minutes)</Label>
                    <Input
                      id="sessionTimeout"
                      type="number"
                      value={securitySettings.sessionTimeout}
                      onChange={(e) => setSecuritySettings({...securitySettings, sessionTimeout: Number(e.target.value)})}
                    />
                  </div>
                </div>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Two-Factor Authentication</Label>
                      <p className="text-sm text-muted-foreground">Require 2FA for all users</p>
                    </div>
                    <Switch
                      checked={securitySettings.twoFactorAuth}
                      onCheckedChange={(checked) => setSecuritySettings({...securitySettings, twoFactorAuth: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Password Complexity</Label>
                      <p className="text-sm text-muted-foreground">Enforce strong password requirements</p>
                    </div>
                    <Switch
                      checked={securitySettings.passwordComplexity}
                      onCheckedChange={(checked) => setSecuritySettings({...securitySettings, passwordComplexity: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Audit Logging</Label>
                      <p className="text-sm text-muted-foreground">Log all system activities</p>
                    </div>
                    <Switch
                      checked={securitySettings.auditLogging}
                      onCheckedChange={(checked) => setSecuritySettings({...securitySettings, auditLogging: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Data Export</Label>
                      <p className="text-sm text-muted-foreground">Allow users to export data</p>
                    </div>
                    <Switch
                      checked={securitySettings.dataExport}
                      onCheckedChange={(checked) => setSecuritySettings({...securitySettings, dataExport: checked})}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>API Access</Label>
                      <p className="text-sm text-muted-foreground">Enable API endpoints</p>
                    </div>
                    <Switch
                      checked={securitySettings.apiAccess}
                      onCheckedChange={(checked) => setSecuritySettings({...securitySettings, apiAccess: checked})}
                    />
                  </div>
                </div>
                <Button onClick={() => alert('Saving security settings')}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Security Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="integrations">
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Globe className="w-5 h-5 mr-2" />
                  Social Media & Integrations
                </CardTitle>
                <CardDescription>Configure third-party integrations and social media connections</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h3 className="font-medium">Social Media Platforms</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <Label>LinkedIn Integration</Label>
                          <p className="text-sm text-muted-foreground">Post jobs to LinkedIn</p>
                        </div>
                        <Switch />
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <Label>Facebook Integration</Label>
                          <p className="text-sm text-muted-foreground">Share updates on Facebook</p>
                        </div>
                        <Switch />
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <Label>Twitter Integration</Label>
                          <p className="text-sm text-muted-foreground">Post job updates</p>
                        </div>
                        <Switch />
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <h3 className="font-medium">Third-Party Services</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <Label>Email Service</Label>
                          <p className="text-sm text-muted-foreground">SendGrid / Mailgun</p>
                        </div>
                        <Switch />
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <Label>SMS Service</Label>
                          <p className="text-sm text-muted-foreground">Twilio integration</p>
                        </div>
                        <Switch />
                      </div>
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <Label>Payment Gateway</Label>
                          <p className="text-sm text-muted-foreground">Razorpay / Stripe</p>
                        </div>
                        <Switch />
                      </div>
                    </div>
                  </div>
                </div>
                <Button onClick={() => alert('Saving integration settings')}>
                  <Save className="w-4 h-4 mr-2" />
                  Save Integration Settings
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default SystemConfiguration;
