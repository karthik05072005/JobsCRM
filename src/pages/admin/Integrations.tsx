import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getSystemConfig, updateSystemConfig } from '@/lib/supabase-client';
import { 
  Globe, 
  Mail, 
  MessageSquare, 
  Phone, 
  Calendar, 
  FileText, 
  Database,
  Shield,
  Settings,
  CheckCircle,
  XCircle,
  AlertTriangle,
  RefreshCw,
  ExternalLink,
  Key,
  Lock
} from 'lucide-react';

const Integrations = () => {
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadIntegrations();
  }, []);

  const loadIntegrations = async () => {
    try {
      setLoading(true);
      const config = await getSystemConfig();
      
      // Transform config to integrations format
      const integrationsData = [
        {
          id: 'twilio',
          name: 'Twilio SMS',
          description: 'Send SMS notifications and OTPs',
          icon: Phone,
          category: 'Communication',
          status: config.find(c => c.key === 'sms_notifications')?.value === 'true' ? 'connected' : 'disconnected',
          enabled: config.find(c => c.key === 'sms_notifications')?.value === 'true',
          settings: {
            apiKey: config.find(c => c.key === 'twilio_api_key')?.value || '',
            phoneNumber: config.find(c => c.key === 'twilio_phone_number')?.value || ''
          },
          features: ['SMS Notifications', 'OTP Verification', 'Bulk Messaging']
        },
        {
          id: 'sendgrid',
          name: 'SendGrid Email',
          description: 'Send email notifications and marketing campaigns',
          icon: Mail,
          category: 'Communication',
          status: config.find(c => c.key === 'email_notifications')?.value === 'true' ? 'connected' : 'disconnected',
          enabled: config.find(c => c.key === 'email_notifications')?.value === 'true',
          settings: {
            apiKey: config.find(c => c.key === 'sendgrid_api_key')?.value || '',
            fromEmail: config.find(c => c.key === 'sendgrid_from_email')?.value || ''
          },
          features: ['Email Notifications', 'Email Templates', 'Marketing Campaigns']
        },
        {
          id: 'linkedin',
          name: 'LinkedIn Integration',
          description: 'Post jobs and sync candidate data from LinkedIn',
          icon: Globe,
          category: 'Social Media',
          status: 'disconnected',
          enabled: false,
          settings: {
            clientId: '',
            clientSecret: ''
          },
          features: ['Job Posting', 'Candidate Sync', 'Company Page Updates']
        },
        {
          id: 'google_calendar',
          name: 'Google Calendar',
          description: 'Sync interviews and meetings with Google Calendar',
          icon: Calendar,
          category: 'Productivity',
          status: 'disconnected',
          enabled: false,
          settings: {
            clientId: '',
            clientSecret: ''
          },
          features: ['Interview Scheduling', 'Meeting Sync', 'Calendar Integration']
        },
        {
          id: 'zapier',
          name: 'Zapier Automation',
          description: 'Connect with 3000+ apps for workflow automation',
          icon: Settings,
          category: 'Automation',
          status: 'disconnected',
          enabled: false,
          settings: {
            apiKey: ''
          },
          features: ['Workflow Automation', 'Multi-app Integration', 'Custom Triggers']
        },
        {
          id: 'slack',
          name: 'Slack Integration',
          description: 'Get notifications and updates in Slack channels',
          icon: MessageSquare,
          category: 'Communication',
          status: 'disconnected',
          enabled: false,
          settings: {
            webhookUrl: '',
            channel: '#general'
          },
          features: ['Notifications', 'Updates', 'Team Collaboration']
        }
      ];
      
      setIntegrations(integrationsData);
    } catch (error) {
      console.error('Error loading integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleIntegration = async (integrationId: string) => {
    try {
      const integration = integrations.find(i => i.id === integrationId);
      const newStatus = !integration.enabled;
      
      // Update the integration status
      setIntegrations(prev => prev.map(i => 
        i.id === integrationId 
          ? { ...i, enabled: newStatus, status: newStatus ? 'connected' : 'disconnected' }
          : i
      ));
      
      // Update system config
      if (integrationId === 'twilio') {
        await updateSystemConfig('sms_notifications', newStatus.toString());
      } else if (integrationId === 'sendgrid') {
        await updateSystemConfig('email_notifications', newStatus.toString());
      }
      
    } catch (error) {
      console.error('Error toggling integration:', error);
    }
  };

  const handleUpdateSettings = async (integrationId: string, settings: any) => {
    try {
      const integration = integrations.find(i => i.id === integrationId);
      
      // Update system config with new settings
      if (integrationId === 'twilio') {
        await updateSystemConfig('twilio_api_key', settings.apiKey);
        await updateSystemConfig('twilio_phone_number', settings.phoneNumber);
      } else if (integrationId === 'sendgrid') {
        await updateSystemConfig('sendgrid_api_key', settings.apiKey);
        await updateSystemConfig('sendgrid_from_email', settings.fromEmail);
      }
      
      // Update local state
      setIntegrations(prev => prev.map(i => 
        i.id === integrationId 
          ? { ...i, settings }
          : i
      ));
      
    } catch (error) {
      console.error('Error updating integration settings:', error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected':
        return 'bg-green-100 text-green-800';
      case 'disconnected':
        return 'bg-gray-100 text-gray-800';
      case 'error':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected':
        return <CheckCircle className="w-4 h-4" />;
      case 'disconnected':
        return <XCircle className="w-4 h-4" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <XCircle className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Communication':
        return 'bg-blue-100 text-blue-800';
      case 'Social Media':
        return 'bg-purple-100 text-purple-800';
      case 'Productivity':
        return 'bg-green-100 text-green-800';
      case 'Automation':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const activeIntegrations = integrations.filter(i => i.enabled).length;
  const totalIntegrations = integrations.length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold">Integrations</h1>
          <p className="text-muted-foreground">Control social media & integrations</p>
        </div>
        <Button onClick={loadIntegrations}>
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh Status
        </Button>
      </div>

      {/* Integration Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Globe className="w-8 h-8 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">{totalIntegrations}</p>
                <p className="text-sm text-muted-foreground">Total Integrations</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-8 h-8 text-green-500" />
              <div>
                <p className="text-2xl font-bold">{activeIntegrations}</p>
                <p className="text-sm text-muted-foreground">Active</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Mail className="w-8 h-8 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">
                  {integrations.filter(i => i.category === 'Communication').length}
                </p>
                <p className="text-sm text-muted-foreground">Communication</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center space-x-2">
              <Shield className="w-8 h-8 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">
                  {integrations.filter(i => i.status === 'connected').length}
                </p>
                <p className="text-sm text-muted-foreground">Connected</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Integration Categories */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {integrations.map((integration) => (
          <Card key={integration.id} className="relative">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-muted rounded-lg">
                    <integration.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <CardTitle className="text-lg">{integration.name}</CardTitle>
                    <CardDescription>{integration.description}</CardDescription>
                    <div className="flex items-center space-x-2 mt-2">
                      <Badge className={getCategoryColor(integration.category)}>
                        {integration.category}
                      </Badge>
                      <Badge className={getStatusColor(integration.status)}>
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(integration.status)}
                          <span>{integration.status}</span>
                        </div>
                      </Badge>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={integration.enabled}
                    onCheckedChange={() => handleToggleIntegration(integration.id)}
                  />
                  <Button variant="outline" size="sm">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Features */}
              <div>
                <h4 className="font-medium mb-2">Features</h4>
                <div className="flex flex-wrap gap-2">
                  {integration.features.map((feature: string, index: number) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                </div>
              </div>

              {/* Settings */}
              {integration.enabled && (
                <div className="border-t pt-4">
                  <h4 className="font-medium mb-3">Settings</h4>
                  <div className="space-y-3">
                    {Object.entries(integration.settings).map(([key, value]) => (
                      <div key={key} className="flex items-center space-x-2">
                        <Label className="text-sm font-medium capitalize">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </Label>
                        <div className="flex-1 flex items-center space-x-2">
                          <Input
                            type={key.includes('secret') || key.includes('key') ? 'password' : 'text'}
                            value={value as string}
                            onChange={(e) => {
                              const newSettings = { ...integration.settings, [key]: e.target.value };
                              setIntegrations(prev => prev.map(i => 
                                i.id === integration.id ? { ...i, settings: newSettings } : i
                              ));
                            }}
                            placeholder={`Enter ${key}`}
                            className="flex-1"
                          />
                          {key.includes('secret') || key.includes('key') ? (
                            <Lock className="w-4 h-4 text-muted-foreground" />
                          ) : (
                            <Key className="w-4 h-4 text-muted-foreground" />
                          )}
                        </div>
                      </div>
                    ))}
                    <Button 
                      size="sm" 
                      onClick={() => handleUpdateSettings(integration.id, integration.settings)}
                    >
                      Save Settings
                    </Button>
                  </div>
                </div>
              )}

              {/* Connection Status */}
              {!integration.enabled && (
                <div className="border-t pt-4">
                  <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Integration is disabled. Enable to configure settings.</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Security Notice */}
      <Card className="border-orange-200 bg-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center text-orange-800">
            <Shield className="w-5 h-5 mr-2" />
            Security Notice
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 text-orange-800">
            <p>• All API keys and credentials are encrypted and stored securely</p>
            <p>• Regular security audits are performed on all integrations</p>
            <p>• Integration access can be revoked at any time</p>
            <p>• Monitor integration logs for any suspicious activity</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default Integrations;
