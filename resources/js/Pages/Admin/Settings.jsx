import React, { useState, useRef } from 'react';
import { Head, useForm, router } from '@inertiajs/react';
import axios from 'axios';
import SidebarLayout from '@/Layouts/SidebarLayout';
import DynamicResourceCards from '@/Components/DynamicResourceCards';
import DynamicTimelineCards from '@/Components/DynamicTimelineCards';
import {
    Box,
    Typography,
    Paper,
    TextField,
    Button,
    FormControl,
    InputLabel,
    Select,
    FormControlLabel,
    Switch,
    Alert,
    Card,
    CardContent,
    Stack,
    Tabs,
    Tab,
    Grid,
    IconButton,
    Divider,
    MenuItem,
    Avatar,
    useTheme,
    Chip,
    Tooltip,
} from '@mui/material';
import SettingsIcon from '@mui/icons-material/Settings';
import InfoIcon from '@mui/icons-material/Info';
import UploadFileIcon from '@mui/icons-material/UploadFile';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import DragIndicatorIcon from '@mui/icons-material/DragIndicator';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import DescriptionIcon from '@mui/icons-material/Description';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import PaymentIcon from '@mui/icons-material/Payment';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import CheckIcon from '@mui/icons-material/Check';
import CampaignIcon from '@mui/icons-material/Campaign';
import { DEFAULT_SPONSORS } from '../../constants/sponsors';

function TabPanel({ children, value, index }) {
    return (
        <div hidden={value !== index}>
            {value === index && <Box sx={{ pt: 3 }}>{children}</Box>}
        </div>
    );
}

// Resource Upload Form Component
function ResourceUploadForm({ onUpload, uploading }) {
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [selectedFile, setSelectedFile] = useState(null);
    const fileInputRef = useRef(null);

    const handleFileSelect = (e) => {
        if (e.target.files && e.target.files[0]) {
            setSelectedFile(e.target.files[0]);
        }
    };

    const handleSubmit = async () => {
        if (!title || !selectedFile) {
            alert('Please provide both title and file');
            return;
        }

        await onUpload(title, description, selectedFile);

        // Reset form
        setTitle('');
        setDescription('');
        setSelectedFile(null);
        if (fileInputRef.current) {
            fileInputRef.current.value = '';
        }
    };

    return (
        <Stack spacing={2}>
            <TextField
                label="Resource Title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                fullWidth
                required
                size="small"
            />
            <TextField
                label="Description (Optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                fullWidth
                multiline
                rows={2}
                size="small"
            />
            <Box>
                <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.jpg,.jpeg,.png,.gif"
                    onChange={handleFileSelect}
                    style={{ display: 'none' }}
                    id="resource-file-input"
                />
                <label htmlFor="resource-file-input">
                    <Button variant="outlined" component="span" fullWidth>
                        {selectedFile ? selectedFile.name : 'Choose File'}
                    </Button>
                </label>
            </Box>
            <Button
                variant="contained"
                onClick={handleSubmit}
                disabled={uploading || !title || !selectedFile}
                sx={{
                    backgroundColor: '#1abc9c',
                    '&:hover': { backgroundColor: '#16a085' },
                }}
            >
                {uploading ? 'Uploading...' : 'Upload Resource'}
            </Button>
        </Stack>
    );
}

// Pricing Settings Tab Component
function PricingSettingsTab({ initialPricing, inputSx, tealBtnSx, sectionCardSx, sectionTitleSx, isDark, c }) {
    const [pricing, setPricing] = useState({
        professional: initialPricing?.professional || 2500000,
        international: initialPricing?.international || 3000000,
        student: initialPricing?.student || 750000,
    });
    const [saving, setSaving] = useState(false);

    const formatIDR = (num) => new Intl.NumberFormat('id-ID').format(num);

    const categories = [
        { key: 'professional', label: 'Professional & IAGI Member', icon: '🏢', desc: 'For professionals and IAGI organization members' },
        { key: 'international', label: 'Professional and Non-IAGI member', icon: '🌍', desc: 'For Professional and Non-IAGI member' },
        { key: 'student', label: 'Student', icon: '🎓', desc: 'For undergraduate students' },
    ];

    const savePricing = async () => {
        setSaving(true);
        try {
            await axios.post('/admin/pricing-settings', { pricing });
            alert('Registration pricing updated successfully!');
            router.reload({ preserveScroll: true });
        } catch (error) {
            console.error('Save failed:', error.response?.data || error);
            alert('Failed to save: ' + (error.response?.data?.message || error.message));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Stack spacing={3}>
                <Card elevation={0} sx={sectionCardSx}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={sectionTitleSx}>
                            💰 Registration Fee Pricing
                        </Typography>
                        <Typography sx={{ color: c.textMuted, fontSize: '0.85rem', mb: 3 }}>
                            Set the registration fee for each participant category. Changes will take effect immediately for new payments.
                        </Typography>

                        <Stack spacing={3}>
                            {categories.map((cat) => (
                                <Card key={cat.key} elevation={0} sx={{
                                    border: `1px solid ${c.cardBorder}`,
                                    borderRadius: '12px',
                                    bgcolor: isDark ? 'rgba(255,255,255,0.02)' : '#fafbfc',
                                }}>
                                    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1.5 }}>
                                            <Typography sx={{ fontSize: '1.5rem' }}>{cat.icon}</Typography>
                                            <Box>
                                                <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: c.textPrimary }}>
                                                    {cat.label}
                                                </Typography>
                                                <Typography sx={{ fontSize: '0.75rem', color: c.textMuted }}>
                                                    {cat.desc}
                                                </Typography>
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                            <Typography sx={{ fontWeight: 600, color: '#1abc9c', fontSize: '0.9rem', minWidth: 40 }}>
                                                IDR
                                            </Typography>
                                            <TextField
                                                type="number"
                                                value={pricing[cat.key]}
                                                onChange={(e) => setPricing({ ...pricing, [cat.key]: parseInt(e.target.value) || 0 })}
                                                fullWidth
                                                size="small"
                                                sx={inputSx}
                                                inputProps={{ min: 0, step: 50000 }}
                                                helperText={`Rp ${formatIDR(pricing[cat.key])}`}
                                            />
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))}
                        </Stack>

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 3, gap: 2 }}>
                            <Button
                                variant="outlined"
                                onClick={() => setPricing({
                                    professional: initialPricing?.professional || 2500000,
                                    international: initialPricing?.international || 3000000,
                                    student: initialPricing?.student || 750000,
                                })}
                                sx={{
                                    color: c.textMuted,
                                    borderColor: c.cardBorder,
                                    borderRadius: '10px',
                                    textTransform: 'none',
                                    fontWeight: 600,
                                    '&:hover': {
                                        borderColor: '#1abc9c',
                                        backgroundColor: isDark ? 'rgba(26,188,156,0.06)' : '#f9fafb',
                                    },
                                }}
                            >
                                Reset
                            </Button>
                            <Button
                                variant="contained"
                                onClick={savePricing}
                                disabled={saving}
                                sx={tealBtnSx}
                            >
                                {saving ? 'Saving...' : 'Save Pricing'}
                            </Button>
                        </Box>
                    </CardContent>
                </Card>
            </Stack>
        </Box>
    );
}

// Payment Gateway Tab Component
function PaymentGatewayTab({ inputSx, tealBtnSx, sectionCardSx, sectionTitleSx, isDark, c, settings, getSettingValue }) {
    const [gateway, setGateway] = useState(() => {
        return getSettingValue('payment_gateway', 'manual');
    });
    const [uniqueCodePrefix, setUniqueCodePrefix] = useState(() => {
        return getSettingValue('payment_unique_code_prefix', '5000');
    });
    const [saving, setSaving] = useState(false);

    const gateways = [
        {
            key: 'manual',
            name: 'Manual Bank Transfer',
            description: 'Manual verification — user transfers to bank account and uploads proof',
            color: '#10b981',
            features: ['Bank Transfer', 'Manual Upload', 'Admin Verification'],
        },
        {
            key: 'xendit',
            name: 'Xendit',
            description: 'Redirect-based checkout — user pays on Xendit hosted page',
            color: '#0064D2',
            features: ['QRIS', 'Virtual Account', 'E-Wallet', 'Credit Card', 'Retail Outlet'],
        },
        {
            key: 'midtrans',
            name: 'Midtrans',
            description: 'Popup-based checkout — user pays without leaving the page',
            color: '#0070BA',
            features: ['QRIS', 'Bank Transfer (VA)', 'GoPay/ShopeePay', 'Credit Card', 'Indomaret/Alfamart'],
        },
    ];

    const saveGateway = async () => {
        setSaving(true);
        try {
            await axios.post('/admin/settings', { key: 'payment_gateway', value: gateway });
            await axios.post('/admin/settings', { key: 'payment_unique_code_prefix', value: uniqueCodePrefix });
            alert('Payment settings updated successfully!');
        } catch (err) {
            alert('Failed to save settings: ' + (err.response?.data?.message || err.message));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Stack spacing={3}>
                <Card elevation={0} sx={sectionCardSx}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={sectionTitleSx}>
                            Active Payment Gateway
                        </Typography>
                        <Typography variant="body2" sx={{ color: c.textMuted, mb: 3, lineHeight: 1.6 }}>
                            Choose which payment gateway to use for conference registration payments.
                            Both gateways are fully configured — switching takes effect immediately.
                        </Typography>

                        <Stack spacing={2}>
                            {gateways.map((gw) => (
                                <Card
                                    key={gw.key}
                                    elevation={0}
                                    onClick={() => setGateway(gw.key)}
                                    sx={{
                                        border: `2px solid ${gateway === gw.key ? gw.color : (isDark ? 'rgba(255,255,255,0.08)' : '#e5e7eb')}`,
                                        borderRadius: '14px',
                                        bgcolor: gateway === gw.key
                                            ? (isDark ? `${gw.color}11` : `${gw.color}08`)
                                            : (isDark ? 'rgba(255,255,255,0.02)' : '#fafafa'),
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease',
                                        '&:hover': {
                                            borderColor: gw.color,
                                            transform: 'translateY(-1px)',
                                        },
                                    }}
                                >
                                    <CardContent sx={{ p: 2.5 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Box sx={{
                                                    width: 44, height: 44,
                                                    borderRadius: '12px',
                                                    bgcolor: `${gw.color}18`,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                }}>
                                                    <PaymentIcon sx={{ fontSize: 24, color: gw.color }} />
                                                </Box>
                                                <Box>
                                                    <Typography variant="subtitle1" sx={{ fontWeight: 700, color: c.textPrimary }}>
                                                        {gw.name}
                                                    </Typography>
                                                    <Typography variant="caption" sx={{ color: c.textMuted }}>
                                                        {gw.description}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <Box sx={{
                                                width: 24, height: 24,
                                                borderRadius: '50%',
                                                border: `2px solid ${gateway === gw.key ? gw.color : (isDark ? 'rgba(255,255,255,0.2)' : '#d1d5db')}`,
                                                bgcolor: gateway === gw.key ? gw.color : 'transparent',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                transition: 'all 0.2s ease',
                                            }}>
                                                {gateway === gw.key && (
                                                    <CheckIcon sx={{ fontSize: 16, color: '#fff' }} />
                                                )}
                                            </Box>
                                        </Box>
                                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.8, mt: 1.5, ml: 7.5 }}>
                                            {gw.features.map((f) => (
                                                <Chip key={f} label={f} size="small" sx={{
                                                    fontSize: '0.7rem',
                                                    height: 24,
                                                    bgcolor: isDark ? 'rgba(255,255,255,0.06)' : '#f3f4f6',
                                                    color: c.textMuted,
                                                    border: 'none',
                                                }} />
                                            ))}
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))}
                        </Stack>

                        <Box sx={{ mt: 4, pt: 3, borderTop: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e5e7eb'}` }}>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700, color: c.textPrimary, mb: 1 }}>
                                Manual Payment Unique Code Prefix
                            </Typography>
                            <Typography variant="body2" sx={{ color: c.textMuted, mb: 2, lineHeight: 1.6 }}>
                                Set the base prefix value for generating unique code nominal transfers. For example, setting <strong>5000</strong> will generate a unique 4-digit code in the range of 5001-5999 based on the submission ID. Setting to <strong>0055</strong> will generate unique codes ending in 55 (e.g., 0055, 0155, 0255...) based on the submission ID.
                            </Typography>
                            <TextField
                                fullWidth
                                type="text"
                                size="small"
                                label="Unique Code Prefix"
                                value={uniqueCodePrefix}
                                onChange={(e) => setUniqueCodePrefix(e.target.value)}
                                helperText="Default value is 5000. Set to 0055 to generate unique codes ending in 55."
                                sx={inputSx}
                            />
                        </Box>

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 3 }}>
                            <Button
                                variant="contained"
                                onClick={saveGateway}
                                disabled={saving}
                                sx={tealBtnSx}
                            >
                                {saving ? 'Saving...' : 'Save Settings'}
                            </Button>
                        </Box>
                    </CardContent>
                </Card>

                <Card elevation={0} sx={sectionCardSx}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={sectionTitleSx}>
                            Webhook URLs
                        </Typography>
                        <Typography variant="body2" sx={{ color: c.textMuted, mb: 2, lineHeight: 1.6 }}>
                            Configure these URLs in your payment gateway dashboard to receive payment notifications.
                        </Typography>
                        <Stack spacing={2}>
                            <Box>
                                <Typography variant="caption" sx={{ color: c.textMuted, fontWeight: 600, mb: 0.5, display: 'block' }}>
                                    Xendit Callback URL
                                </Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={`${window.location.origin}/api/xendit/notification`}
                                    InputProps={{ readOnly: true }}
                                    sx={inputSx}
                                />
                            </Box>
                            <Box>
                                <Typography variant="caption" sx={{ color: c.textMuted, fontWeight: 600, mb: 0.5, display: 'block' }}>
                                    Midtrans Notification URL
                                </Typography>
                                <TextField
                                    fullWidth
                                    size="small"
                                    value={`${window.location.origin}/api/midtrans/notification`}
                                    InputProps={{ readOnly: true }}
                                    sx={inputSx}
                                />
                            </Box>
                        </Stack>
                    </CardContent>
                </Card>
            </Stack>
        </Box>
    );
}

// Menu Visibility Tab Component
function MenuVisibilityTab({ inputSx, tealBtnSx, sectionCardSx, sectionTitleSx, isDark, c, settings, getSettingValue, getSettingId }) {
    const [visibility, setVisibility] = useState(() => {
        const data = getSettingValue('menu_visibility', null);
        if (data && typeof data === 'object') return data;
        return { payments: true, certificates: true };
    });
    const [saving, setSaving] = useState(false);

    const menus = [
        {
            key: 'payments',
            label: 'Payments',
            description: 'Payment Center for conference registration fees via Midtrans',
            icon: <PaymentIcon sx={{ fontSize: 28 }} />,
            color: '#ea580c',
            bgColor: isDark ? 'rgba(234,88,12,0.08)' : '#fff7ed',
        },
        {
            key: 'certificates',
            label: 'Certificates',
            description: 'Certificate download page for accepted authors',
            icon: <WorkspacePremiumIcon sx={{ fontSize: 28 }} />,
            color: '#7c3aed',
            bgColor: isDark ? 'rgba(124,58,237,0.08)' : '#f5f3ff',
        },
    ];

    const handleToggle = (key) => {
        setVisibility(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const saveVisibility = async () => {
        setSaving(true);
        try {
            await axios.post('/admin/save-menu-visibility', { visibility });
            alert('Menu visibility saved! Changes will take effect on next page load.');
            router.reload({ preserveScroll: true });
        } catch (error) {
            console.error('Save failed:', error);
            alert('Failed to save: ' + (error.response?.data?.message || error.message));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Stack spacing={3}>
                <Card elevation={0} sx={sectionCardSx}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={sectionTitleSx}>
                            👁️ Menu Visibility Control
                        </Typography>
                        <Typography sx={{ color: c.textMuted, fontSize: '0.85rem', mb: 3 }}>
                            Toggle which menus are visible to regular users (authors). Admin menus are always visible regardless of these settings.
                        </Typography>

                        <Alert severity="info" sx={{ mb: 3, borderRadius: '12px' }}>
                            <strong>Note:</strong> Hiding a menu only removes it from the sidebar navigation. Direct URL access is still possible. Use this to temporarily hide features that are not yet ready (e.g., Payments before Midtrans production is activated).
                        </Alert>

                        <Stack spacing={2}>
                            {menus.map((menu) => (
                                <Card key={menu.key} elevation={0} sx={{
                                    border: `1.5px solid ${visibility[menu.key]
                                        ? (isDark ? 'rgba(16,185,129,0.2)' : '#a7f3d0')
                                        : (isDark ? 'rgba(239,68,68,0.2)' : '#fecaca')}`,
                                    borderRadius: '14px',
                                    bgcolor: visibility[menu.key]
                                        ? (isDark ? 'rgba(16,185,129,0.04)' : '#f0fdf4')
                                        : (isDark ? 'rgba(239,68,68,0.04)' : '#fef2f2'),
                                    transition: 'all 0.3s ease',
                                }}>
                                    <CardContent sx={{ p: 2.5, '&:last-child': { pb: 2.5 } }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                <Box sx={{
                                                    width: 48, height: 48, borderRadius: '12px',
                                                    bgcolor: menu.bgColor,
                                                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                    color: menu.color,
                                                    border: `1px solid ${isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.06)'}`,
                                                }}>
                                                    {menu.icon}
                                                </Box>
                                                <Box>
                                                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                        <Typography sx={{ fontWeight: 700, fontSize: '0.95rem', color: c.textPrimary }}>
                                                            {menu.label}
                                                        </Typography>
                                                        {visibility[menu.key] ? (
                                                            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.2, borderRadius: '6px', bgcolor: isDark ? 'rgba(16,185,129,0.15)' : '#d1fae5', color: '#059669', fontSize: '0.65rem', fontWeight: 700 }}>
                                                                <VisibilityIcon sx={{ fontSize: 12 }} /> Visible
                                                            </Box>
                                                        ) : (
                                                            <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5, px: 1, py: 0.2, borderRadius: '6px', bgcolor: isDark ? 'rgba(239,68,68,0.15)' : '#fee2e2', color: '#dc2626', fontSize: '0.65rem', fontWeight: 700 }}>
                                                                <VisibilityOffIcon sx={{ fontSize: 12 }} /> Hidden
                                                            </Box>
                                                        )}
                                                    </Box>
                                                    <Typography sx={{ fontSize: '0.78rem', color: c.textMuted, mt: 0.3 }}>
                                                        {menu.description}
                                                    </Typography>
                                                </Box>
                                            </Box>
                                            <Switch
                                                checked={visibility[menu.key]}
                                                onChange={() => handleToggle(menu.key)}
                                                sx={{
                                                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#10b981' },
                                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#10b981' },
                                                }}
                                            />
                                        </Box>
                                    </CardContent>
                                </Card>
                            ))}
                        </Stack>

                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 3 }}>
                            <Button
                                variant="contained"
                                onClick={saveVisibility}
                                disabled={saving}
                                sx={tealBtnSx}
                            >
                                {saving ? 'Saving...' : 'Save Visibility Settings'}
                            </Button>
                        </Box>
                    </CardContent>
                </Card>
            </Stack>
        </Box>
    );
}

function DashboardAnnouncementTab({ inputSx, tealBtnSx, sectionCardSx, sectionTitleSx, isDark, c, settings, getSettingValue }) {
    const announcementVal = getSettingValue('dashboard_announcement');

    // Initialize announcement state
    const [title, setTitle] = useState(() => {
        return announcementVal?.title || '';
    });
    const [content, setContent] = useState(() => {
        return announcementVal?.content || '';
    });
    const [active, setActive] = useState(() => {
        return announcementVal?.active || false;
    });
    const [saving, setSaving] = useState(false);

    const saveAnnouncement = async () => {
        setSaving(true);
        try {
            await axios.post('/admin/settings', {
                key: 'dashboard_announcement',
                value: JSON.stringify({
                    title,
                    content,
                    active,
                    updated_at: new Date().toISOString()
                }),
                group: 'system',
                type: 'json'
            });
            alert('Dashboard announcement updated successfully!');
            router.reload({ preserveScroll: true });
        } catch (err) {
            alert('Failed to save announcement: ' + (err.response?.data?.message || err.message));
        } finally {
            setSaving(false);
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Stack spacing={3}>
                <Card elevation={0} sx={sectionCardSx}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={sectionTitleSx}>
                            📢 Dashboard Announcement Popup
                        </Typography>
                        <Typography variant="body2" sx={{ color: c.textMuted, mb: 3, lineHeight: 1.6 }}>
                            Configure a popup announcement that will be displayed to all users (authors) on their dashboard.
                            The popup supports HTML tags for links, bold text, lists, etc.
                        </Typography>

                        <Stack spacing={3}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={active}
                                        onChange={(e) => setActive(e.target.checked)}
                                        color="primary"
                                        sx={{
                                            '& .MuiSwitch-switchBase.Mui-checked': { color: '#1abc9c' },
                                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#1abc9c' },
                                        }}
                                    />
                                }
                                label={
                                    <Typography sx={{ fontWeight: 600, color: c.textPrimary }}>
                                        Active (Show Popup to Users)
                                    </Typography>
                                }
                            />

                            <TextField
                                fullWidth
                                label="Announcement Title"
                                placeholder="e.g. Extended Submission Deadline!"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                sx={inputSx}
                                required
                            />

                            <TextField
                                fullWidth
                                label="Announcement Message"
                                placeholder="Enter announcement content here (HTML allowed)..."
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                multiline
                                rows={6}
                                sx={inputSx}
                                required
                            />

                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button
                                    variant="contained"
                                    onClick={saveAnnouncement}
                                    disabled={saving || !title || !content}
                                    sx={tealBtnSx}
                                >
                                    {saving ? 'Saving...' : 'Save Announcement'}
                                </Button>
                            </Box>
                        </Stack>
                    </CardContent>
                </Card>
            </Stack>
        </Box>
    );
}

// Visitor Tickets Configuration Tab Component
function VisitorTicketsTab({ inputSx, tealBtnSx, sectionCardSx, sectionTitleSx, isDark, c, settings, getSettingValue }) {
    const [enabled, setEnabled] = useState(getSettingValue('visitor_registration_enabled', '1') === '1');
    const [priceIagiPro, setPriceIagiPro] = useState(getSettingValue('visitor_ticket_price_iagi_member_professional', 3000000));
    const [priceNonIagiPro, setPriceNonIagiPro] = useState(getSettingValue('visitor_ticket_price_non_iagi_member_professional', 4000000));
    const [priceIagiExpat, setPriceIagiExpat] = useState(getSettingValue('visitor_ticket_price_iagi_member_expatriate', 6000000));
    const [priceNonIagiExpat, setPriceNonIagiExpat] = useState(getSettingValue('visitor_ticket_price_non_iagi_member_expatriate', 7000000));
    const [priceStudent, setPriceStudent] = useState(getSettingValue('visitor_ticket_price_student_undergraduate', 1000000));
    const [priceDosen, setPriceDosen] = useState(getSettingValue('visitor_ticket_price_dosen', 1500000));
    const [priceProfessional, setPriceProfessional] = useState(getSettingValue('visitor_ticket_price_professional', 1500000));
    const [priceExclusive, setPriceExclusive] = useState(getSettingValue('visitor_ticket_price_exclusive', 500000));
    const [priceNonExclusive, setPriceNonExclusive] = useState(getSettingValue('visitor_ticket_price_non_exclusive', 0));
    const [eventDate, setEventDate] = useState(getSettingValue('visitor_event_date', '3-5 November 2026'));
    const defaultBankTransferInfo = "Bank : Mandiri\nAccount No. : 1030099991461\nAccount Holder : IAGI";
    const rawBankInfo = getSettingValue('visitor_bank_transfer_info', defaultBankTransferInfo);
    const initialBankInfo = typeof rawBankInfo === 'string'
        ? rawBankInfo
            .replace(/137-00-1234567-8/g, '1030099991461')
            .replace(/Ikatan Ahli Geologi Indonesia \(IAGI\)/g, 'IAGI')
            .replace(/Mandiri\s+Bank/gi, 'Bank : Mandiri')
            .replace(/Bank\s+Mandiri/gi, 'Bank : Mandiri')
            .replace(/Account\s+Number\s*:/gi, 'Account No. :')
            .replace(/No\.\s*Rek\s*:/gi, 'Account No. :')
            .replace(/a\.\s*n\.\s*:?/gi, 'Account Holder : ')
            .replace(/atas\s*nama\s*:?/gi, 'Account Holder : ')
        : rawBankInfo;
    const [bankInfo, setBankInfo] = useState(initialBankInfo);
    const [eventVenue, setEventVenue] = useState(getSettingValue('visitor_event_venue', 'Royal Ambarrukmo Yogyakarta'));
    const [freePassUnlocked, setFreePassUnlocked] = useState(getSettingValue('visitor_free_pass_unlocked', '1') === '1');
    const [freePassUnlockDate, setFreePassUnlockDate] = useState(getSettingValue('visitor_free_pass_unlock_date', '2026-11-03T00:00'));
    
    const [exclusiveTemplate, setExclusiveTemplate] = useState(getSettingValue('visitor_exclusive_lanyard_template', ''));
    const [nonExclusiveTemplate, setNonExclusiveTemplate] = useState(getSettingValue('visitor_non_exclusive_lanyard_template', ''));
    const [qrisImage, setQrisImage] = useState(getSettingValue('visitor_qris_image', ''));
    
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState({ exclusive: false, non_exclusive: false, qris: false });

    const handleSaveSettings = async () => {
        setSaving(true);
        try {
            const response = await axios.post(route('admin.settings.saveVisitorTickets'), {
                visitor_registration_enabled: enabled ? '1' : '0',
                visitor_free_pass_unlocked: freePassUnlocked ? '1' : '0',
                visitor_free_pass_unlock_date: freePassUnlockDate,
                visitor_ticket_price_iagi_member_professional: priceIagiPro,
                visitor_ticket_price_non_iagi_member_professional: priceNonIagiPro,
                visitor_ticket_price_iagi_member_expatriate: priceIagiExpat,
                visitor_ticket_price_non_iagi_member_expatriate: priceNonIagiExpat,
                visitor_ticket_price_student_undergraduate: priceStudent,
                visitor_ticket_price_dosen: priceDosen,
                visitor_ticket_price_professional: priceProfessional,
                visitor_ticket_price_exclusive: priceExclusive,
                visitor_ticket_price_non_exclusive: priceNonExclusive,
                visitor_event_date: eventDate,
                visitor_event_venue: eventVenue,
                visitor_bank_transfer_info: bankInfo,
            });
            alert(response.data.message || 'Pengaturan tiket penonton berhasil disimpan!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Gagal menyimpan pengaturan.');
        } finally {
            setSaving(false);
        }
    };

    const handleUploadTemplate = async (type, file) => {
        if (!file) return;
        setUploading(prev => ({ ...prev, [type]: true }));
        
        const formData = new FormData();
        formData.append('type', type);
        formData.append('file', file);

        try {
            const response = await axios.post(route('admin.settings.uploadVisitorLanyardTemplate'), formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });
            if (type === 'exclusive') setExclusiveTemplate(response.data.path);
            if (type === 'non_exclusive') setNonExclusiveTemplate(response.data.path);
            if (type === 'qris') setQrisImage(response.data.path);
            alert(response.data.message || 'Berhasil diunggah!');
        } catch (error) {
            console.error('Upload error:', error);
            alert('Gagal mengunggah template.');
        } finally {
            setUploading(prev => ({ ...prev, [type]: false }));
        }
    };

    return (
        <Box sx={{ p: 3 }}>
            <Stack spacing={4}>
                {/* 1. General & Pricing Settings */}
                <Card elevation={0} sx={sectionCardSx}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={sectionTitleSx}>
                            🎫 Konfigurasi Kategori & Harga Tiket Registrasi Konferensi
                        </Typography>
                        <Typography variant="body2" sx={{ color: c.textMuted, mb: 3 }}>
                            Atur harga tiket registrasi konferensi, status buka/tutup pendaftaran, serta informasi venue.
                        </Typography>

                        <Stack spacing={3}>
                            <FormControlLabel
                                control={
                                    <Switch
                                        checked={enabled}
                                        onChange={(e) => setEnabled(e.target.checked)}
                                        sx={{
                                            '& .MuiSwitch-switchBase.Mui-checked': { color: '#10b981' },
                                            '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#10b981' },
                                        }}
                                    />
                                }
                                label={
                                    <Typography sx={{ fontWeight: 600, color: c.textPrimary }}>
                                        Pendaftaran Tiket Registrasi Aktif (Buka Registrasi Online)
                                    </Typography>
                                }
                            />

                            {/* Visitor Pass (Free) Unlock Control Card */}
                            <Paper
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    borderRadius: '14px',
                                    border: freePassUnlocked ? '1.5px solid #10b981' : '1.5px solid #f59e0b',
                                    bgcolor: freePassUnlocked ? (isDark ? 'rgba(16, 185, 129, 0.08)' : '#f0fdf4') : (isDark ? 'rgba(245, 158, 11, 0.08)' : '#fffbeb'),
                                }}
                            >
                                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 2 }}>
                                    <Box sx={{ flex: 1, minWidth: 260 }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 0.5 }}>
                                            <Typography sx={{ fontWeight: 800, fontSize: '0.95rem', color: freePassUnlocked ? '#065f46' : '#92400e' }}>
                                                {freePassUnlocked ? '🔓 Status Tiket Visitor Pass (Free): TERBUKA' : '🔒 Status Tiket Visitor Pass (Free): TERKUNCI (Coming Soon)'}
                                            </Typography>
                                            <Chip
                                                label={freePassUnlocked ? 'OPEN FOR PUBLIC' : 'LOCKED'}
                                                size="small"
                                                sx={{
                                                    fontWeight: 900,
                                                    fontSize: '0.62rem',
                                                    height: 20,
                                                    bgcolor: freePassUnlocked ? '#dcfce7' : '#fef3c7',
                                                    color: freePassUnlocked ? '#15803d' : '#b45309',
                                                }}
                                            />
                                        </Box>
                                        <Typography variant="caption" sx={{ color: freePassUnlocked ? '#047857' : '#b45309', display: 'block', lineHeight: 1.5 }}>
                                            {freePassUnlocked
                                                ? 'Tiket pendaftaran gratis (Visitor Pass) saat ini terbuka untuk umum. Pengunjung di landing page dapat langsung memilih dan mendaftar.'
                                                : 'Tiket pendaftaran gratis terkunci dan menampilkan badge "COMING SOON" di landing page registrasi.'}
                                        </Typography>
                                    </Box>
                                    <FormControlLabel
                                        control={
                                            <Switch
                                                checked={freePassUnlocked}
                                                onChange={(e) => setFreePassUnlocked(e.target.checked)}
                                                sx={{
                                                    '& .MuiSwitch-switchBase.Mui-checked': { color: '#10b981' },
                                                    '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': { backgroundColor: '#10b981' },
                                                }}
                                            />
                                        }
                                        label={
                                            <Typography sx={{ fontWeight: 700, fontSize: '0.88rem', color: c.textPrimary }}>
                                                {freePassUnlocked ? 'Buka Sekarang' : 'Terkunci'}
                                            </Typography>
                                        }
                                        sx={{ m: 0 }}
                                    />
                                </Box>
                                {!freePassUnlocked && (
                                    <Box sx={{ mt: 2, pt: 2, borderTop: '1px dashed #fde68a' }}>
                                        <Typography variant="caption" sx={{ fontWeight: 700, color: '#92400e', display: 'block', mb: 1 }}>
                                            📅 Jadwal Buka Otomatis (Opsional jika ingin dijadwalkan):
                                        </Typography>
                                        <TextField
                                            type="datetime-local"
                                            size="small"
                                            value={freePassUnlockDate}
                                            onChange={(e) => setFreePassUnlockDate(e.target.value)}
                                            sx={{ ...inputSx, maxWidth: 320 }}
                                            helperText="Tiket akan otomatis terbuka saat mencapai tanggal & waktu ini (WIB)."
                                        />
                                    </Box>
                                )}
                            </Paper>

                            <Grid container spacing={2}>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="IAGI Member - Professional (IDR)"
                                        value={priceIagiPro}
                                        onChange={(e) => setPriceIagiPro(e.target.value)}
                                        sx={inputSx}
                                        helperText={`Rp ${Number(priceIagiPro || 0).toLocaleString('id-ID')} / orang`}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Non IAGI Member - Professional (IDR)"
                                        value={priceNonIagiPro}
                                        onChange={(e) => setPriceNonIagiPro(e.target.value)}
                                        sx={inputSx}
                                        helperText={`Rp ${Number(priceNonIagiPro || 0).toLocaleString('id-ID')} / orang`}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="IAGI Member - Expatriate (IDR)"
                                        value={priceIagiExpat}
                                        onChange={(e) => setPriceIagiExpat(e.target.value)}
                                        sx={inputSx}
                                        helperText={`Rp ${Number(priceIagiExpat || 0).toLocaleString('id-ID')} / orang`}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Non IAGI Member - Expatriate (IDR)"
                                        value={priceNonIagiExpat}
                                        onChange={(e) => setPriceNonIagiExpat(e.target.value)}
                                        sx={inputSx}
                                        helperText={`Rp ${Number(priceNonIagiExpat || 0).toLocaleString('id-ID')} / orang`}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Student Undergraduate (IDR)"
                                        value={priceStudent}
                                        onChange={(e) => setPriceStudent(e.target.value)}
                                        sx={inputSx}
                                        helperText={`Rp ${Number(priceStudent || 0).toLocaleString('id-ID')} / orang`}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Participant - Dosen (IDR)"
                                        value={priceDosen}
                                        onChange={(e) => setPriceDosen(e.target.value)}
                                        sx={inputSx}
                                        helperText={`Rp ${Number(priceDosen || 0).toLocaleString('id-ID')} / orang`}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Participant - Professional (IDR)"
                                        value={priceProfessional}
                                        onChange={(e) => setPriceProfessional(e.target.value)}
                                        sx={inputSx}
                                        helperText={`Rp ${Number(priceProfessional || 0).toLocaleString('id-ID')} / orang`}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Visitor Exclusive VIP (IDR)"
                                        value={priceExclusive}
                                        onChange={(e) => setPriceExclusive(e.target.value)}
                                        sx={inputSx}
                                        helperText={`Rp ${Number(priceExclusive || 0).toLocaleString('id-ID')} / orang`}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        type="number"
                                        label="Visitor Non-Exclusive (IDR)"
                                        value={priceNonExclusive}
                                        onChange={(e) => setPriceNonExclusive(e.target.value)}
                                        sx={inputSx}
                                        helperText="Default 0 (Gratis / Free Pass)"
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Tanggal Acara"
                                        value={eventDate}
                                        onChange={(e) => setEventDate(e.target.value)}
                                        sx={inputSx}
                                    />
                                </Grid>
                                <Grid item xs={12} sm={6}>
                                    <TextField
                                        fullWidth
                                        label="Lokasi / Venue Acara"
                                        value={eventVenue}
                                        onChange={(e) => setEventVenue(e.target.value)}
                                        sx={inputSx}
                                    />
                                </Grid>
                                <Grid item xs={12}>
                                    <TextField
                                        fullWidth
                                        label="Informasi Rekening Bank Transfer (Manual / SWIFT)"
                                        value={bankInfo}
                                        onChange={(e) => setBankInfo(e.target.value)}
                                        multiline
                                        rows={3}
                                        sx={inputSx}
                                    />
                                </Grid>
                            </Grid>

                            <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                <Button
                                    variant="contained"
                                    onClick={handleSaveSettings}
                                    disabled={saving}
                                    sx={tealBtnSx}
                                >
                                    {saving ? 'Menyimpan...' : 'Simpan Pengaturan Tiket'}
                                </Button>
                            </Box>
                        </Stack>
                    </CardContent>
                </Card>

                {/* 2. Upload Template Desain Lanyard / ID Card Fisik */}
                <Card elevation={0} sx={sectionCardSx}>
                    <CardContent sx={{ p: 3 }}>
                        <Typography variant="h6" sx={sectionTitleSx}>
                            🪪 Upload Template Desain Kartu Lanyard / ID Card
                        </Typography>
                        <Typography variant="body2" sx={{ color: c.textMuted, mb: 3 }}>
                            Unggah file gambar background template untuk kartu fisik Exclusive dan Non-Exclusive (Format PNG/JPG, Rasio Tegak A6).
                        </Typography>

                        <Grid container spacing={3}>
                            {/* Exclusive Lanyard Template */}
                            <Grid item xs={12} md={4}>
                                <Paper sx={{ p: 2.5, borderRadius: '12px', border: `1px solid ${c.cardBorder}`, bgcolor: isDark ? 'rgba(0,0,0,0.2)' : '#f8fafc', textAlign: 'center' }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#eab308', mb: 1 }}>
                                        ⭐ Template Lanyard Exclusive
                                    </Typography>
                                    {exclusiveTemplate ? (
                                        <Box component="img" src={exclusiveTemplate.startsWith('http') || exclusiveTemplate.startsWith('/') ? exclusiveTemplate : `/storage/${exclusiveTemplate}`} alt="Exclusive Template" sx={{ width: '100%', height: 160, objectFit: 'contain', borderRadius: '8px', mb: 2, bgcolor: '#fff' }} />
                                    ) : (
                                        <Box sx={{ height: 160, border: '2px dashed #64748b', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                                            <Typography variant="caption" sx={{ color: c.textMuted }}>Belum ada template</Typography>
                                        </Box>
                                    )}
                                    <Button
                                        variant="outlined"
                                        component="label"
                                        size="small"
                                        disabled={uploading.exclusive}
                                        sx={{ textTransform: 'none', borderRadius: '8px' }}
                                    >
                                        {uploading.exclusive ? 'Mengunggah...' : 'Pilih Gambar Template'}
                                        <input type="file" accept="image/*" hidden onChange={(e) => handleUploadTemplate('exclusive', e.target.files?.[0])} />
                                    </Button>
                                </Paper>
                            </Grid>

                            {/* Non-Exclusive Lanyard Template */}
                            <Grid item xs={12} md={4}>
                                <Paper sx={{ p: 2.5, borderRadius: '12px', border: `1px solid ${c.cardBorder}`, bgcolor: isDark ? 'rgba(0,0,0,0.2)' : '#f8fafc', textAlign: 'center' }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#3b82f6', mb: 1 }}>
                                        🎫 Template Lanyard Non-Exclusive
                                    </Typography>
                                    {nonExclusiveTemplate ? (
                                        <Box component="img" src={nonExclusiveTemplate.startsWith('http') || nonExclusiveTemplate.startsWith('/') ? nonExclusiveTemplate : `/storage/${nonExclusiveTemplate}`} alt="Non-Exclusive Template" sx={{ width: '100%', height: 160, objectFit: 'contain', borderRadius: '8px', mb: 2, bgcolor: '#fff' }} />
                                    ) : (
                                        <Box sx={{ height: 160, border: '2px dashed #64748b', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                                            <Typography variant="caption" sx={{ color: c.textMuted }}>Belum ada template</Typography>
                                        </Box>
                                    )}
                                    <Button
                                        variant="outlined"
                                        component="label"
                                        size="small"
                                        disabled={uploading.non_exclusive}
                                        sx={{ textTransform: 'none', borderRadius: '8px' }}
                                    >
                                        {uploading.non_exclusive ? 'Mengunggah...' : 'Pilih Gambar Template'}
                                        <input type="file" accept="image/*" hidden onChange={(e) => handleUploadTemplate('non_exclusive', e.target.files?.[0])} />
                                    </Button>
                                </Paper>
                            </Grid>

                            {/* QRIS Image Upload */}
                            <Grid item xs={12} md={4}>
                                <Paper sx={{ p: 2.5, borderRadius: '12px', border: `1px solid ${c.cardBorder}`, bgcolor: isDark ? 'rgba(0,0,0,0.2)' : '#f8fafc', textAlign: 'center' }}>
                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: '#10b981', mb: 1 }}>
                                        📱 Gambar QRIS IAGI
                                    </Typography>
                                    {qrisImage ? (
                                        <Box component="img" src={qrisImage.startsWith('http') || qrisImage.startsWith('/') ? qrisImage : `/storage/${qrisImage}`} alt="QRIS IAGI" sx={{ width: '100%', height: 160, objectFit: 'contain', borderRadius: '8px', mb: 2, bgcolor: '#fff' }} />
                                    ) : (
                                        <Box sx={{ height: 160, border: '2px dashed #64748b', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', mb: 2 }}>
                                            <Typography variant="caption" sx={{ color: c.textMuted }}>Belum ada QRIS</Typography>
                                        </Box>
                                    )}
                                    <Button
                                        variant="outlined"
                                        component="label"
                                        size="small"
                                        disabled={uploading.qris}
                                        sx={{ textTransform: 'none', borderRadius: '8px' }}
                                    >
                                        {uploading.qris ? 'Mengunggah...' : 'Pilih Gambar QRIS'}
                                        <input type="file" accept="image/*" hidden onChange={(e) => handleUploadTemplate('qris', e.target.files?.[0])} />
                                    </Button>
                                </Paper>
                            </Grid>
                        </Grid>
                    </CardContent>
                </Card>
            </Stack>
        </Box>
    );
}

export default function Settings({ settings, submissionSettings, pricing: initialPricing }) {
    const theme = useTheme();
    const c = theme.palette.custom;
    const isDark = theme.palette.mode === 'dark';
    const [tabValue, setTabValue] = useState(() => {
        if (typeof window !== 'undefined') {
            const urlParams = new URLSearchParams(window.location.search);
            const tabParam = urlParams.get('tab');
            if (tabParam === 'visitor' || tabParam === 'visitor_tickets' || tabParam === '6') return 6;
            if (window.location.hash === '#visitor' || window.location.hash === '#visitor-tickets') return 6;
        }
        return 0;
    });
    const [uploading, setUploading] = useState(false);

    // Drag & Drop State for Keynote Speakers
    const [draggedSpeakerIndex, setDraggedSpeakerIndex] = useState(null);
    const [dragOverSpeakerSlot, setDragOverSpeakerSlot] = useState(null);
    const [speakerDragOverFileIndex, setSpeakerDragOverFileIndex] = useState(null);

    // Drag & Drop State for Sponsors
    const [draggedSponsorIndex, setDraggedSponsorIndex] = useState(null);
    const [dragOverSponsorSlot, setDragOverSponsorSlot] = useState(null);
    const [sponsorDragOverFileIndex, setSponsorDragOverFileIndex] = useState(null);

    // Shared premium styles
    const inputSx = { '& .MuiOutlinedInput-root': { borderRadius: '10px', '& fieldset': { borderColor: c.cardBorder }, '&:hover fieldset': { borderColor: '#1abc9c' }, '&.Mui-focused fieldset': { borderColor: '#1abc9c' } }, '& .MuiInputLabel-root.Mui-focused': { color: '#1abc9c' }, '& input, & textarea': { color: c.textPrimary }, '& .MuiFormHelperText-root': { color: c.textMuted } };
    const tealBtnSx = { background: 'linear-gradient(135deg, #0d7a6a 0%, #1abc9c 100%)', '&:hover': { background: 'linear-gradient(135deg, #16a085 0%, #0d7a6a 100%)' }, borderRadius: '10px', textTransform: 'none', fontWeight: 600, px: 3, boxShadow: '0 4px 14px rgba(26,188,156,0.35)' };
    const sectionCardSx = { borderRadius: '14px', border: `1px solid ${c.cardBorder}`, bgcolor: c.cardBg, overflow: 'hidden' };
    const sectionTitleSx = { fontWeight: 700, fontSize: '1rem', color: '#1abc9c', mb: 2 };

    // Parse settings from grouped format
    const getSettingValue = (key, defaultValue = '') => {
        if (!settings) return defaultValue;

        for (const section in settings) {
            const raw = settings[section];
            const sectionItems = Array.isArray(raw)
                ? raw
                : (raw && typeof raw === 'object' ? Object.values(raw) : []);
            const setting = sectionItems.find(s => s && s.key === key);
            if (setting) {
                if (setting.type === 'json') {
                    try {
                        return typeof setting.value === 'string' ? JSON.parse(setting.value) : setting.value;
                    } catch (e) {
                        return defaultValue;
                    }
                }
                return setting.value;
            }
        }
        return defaultValue;
    };

    // Get setting ID by key
    const getSettingId = (key) => {
        if (!settings) return null;

        for (const section in settings) {
            const raw = settings[section];
            const sectionItems = Array.isArray(raw)
                ? raw
                : (raw && typeof raw === 'object' ? Object.values(raw) : []);
            const setting = sectionItems.find(s => s && s.key === key);
            if (setting) return setting.id;
        }
        return null;
    };

    // Landing Page Settings State
    const [landingTheme, setLandingTheme] = useState(() => {
        const val = getSettingValue('landing_theme', 'v1');
        return val === 'v2' ? 'v2' : 'v1';
    });
    const [savingLandingTheme, setSavingLandingTheme] = useState(false);
    const [countdownDate, setCountdownDate] = useState(() => {
        const val = getSettingValue('countdown_target_date', '');
        return val || '2026-11-03T08:00';
    });
    const [countdownLabel, setCountdownLabel] = useState(() => {
        const val = getSettingValue('countdown_label', '');
        if (
            !val ||
            val === 'ABSTRACT SUBMISSION DEADLINE' ||
            val === 'ROAD TO 55TH PIT IAGI & GEOSEA XIX 2026' ||
            val === 'ROAD TO 55TH PIT IAGI-GEOSEA XIX 2026' ||
            val.toLowerCase().includes('abstract submission')
        ) {
            return 'ROAD TO 55ᵀᴴ PIT IAGI-GEOSEA XIX 2026';
        }
        return val;
    });
    const [countdownSublabel, setCountdownSublabel] = useState(() => {
        const val = getSettingValue('countdown_sublabel', '');
        if (val && val.includes('abstrak')) {
            return '';
        }
        return val || '';
    });
    const [countdownDateText, setCountdownDateText] = useState(() => {
        const val = getSettingValue('countdown_date_text', '');
        if (!val || val === '2 November 2026 (23:59 WIB)') {
            return '3 - 5 November 2026';
        }
        return val;
    });
    const [contactInfo, setContactInfo] = useState(() => {
        const info = getSettingValue('contact_info', '{}');
        try {
            return typeof info === 'string' ? JSON.parse(info) : info;
        } catch (e) {
            return { phone: '', email: '', location: '', maps_url: '' };
        }
    });
    const [timeline, setTimeline] = useState(getSettingValue('timeline', []));
    const speakersFromDB = getSettingValue('keynote_speakers', []);
    const [speakers, setSpeakers] = useState(
        speakersFromDB && speakersFromDB.length > 0
            ? speakersFromDB
            : [{ name: '', title: '', photo: '', institution: '' }]
    );
    const [speakerFilterTab, setSpeakerFilterTab] = useState('ALL'); // 'ALL' | 'Day 1' | 'Day 2'
    const [speakersDescription, setSpeakersDescription] = useState(
        getSettingValue('keynote_speakers_description', 'Distinguished experts bridging the gap between geological science and practical sustainability.')
    );
    const [sponsors, setSponsors] = useState(() => {
        const val = getSettingValue('sponsors', []);
        return (Array.isArray(val) && val.length > 0) ? val : DEFAULT_SPONSORS;
    });
    const [sponsorsFilterTab, setSponsorsFilterTab] = useState('ALL'); // 'ALL' | 'EXHIBITORS' | 'SPONSORS'
    const [sponsorsDescription, setSponsorsDescription] = useState(
        getSettingValue('sponsors_description', 'Empowering the future of geological science through strategic partnerships.')
    );
    const [partners, setPartners] = useState(getSettingValue('partners', []));
    const [savingPartners, setSavingPartners] = useState(false);
    const [resources, setResources] = useState(getSettingValue('resources', []));
    // Conference Resources Text Settings
    const [resourcesText, setResourcesText] = useState(() => {
        const data = getSettingValue('resources_text', null);
        if (data && typeof data === 'object') return data;
        return {
            section_label: 'DOWNLOADS',
            title: 'Seminar Resources',
            subtitle: 'Everything you need to prepare a professional presentation for the IAGI-GEOSEA 2026 conference.',
        };
    });
    const [savingResourcesText, setSavingResourcesText] = useState(false);
    const [savingCountdown, setSavingCountdown] = useState(false);
    const [savingContactInfo, setSavingContactInfo] = useState(false);
    const [savingSpeakers, setSavingSpeakers] = useState(false);
    const [savingSponsors, setSavingSponsors] = useState(false);

    // AFGEO Members State
    const [afgeoMembers, setAfgeoMembers] = useState(() => {
        const data = getSettingValue('afgeo_members', null);
        if (data && Array.isArray(data)) return data;
        return [
            { name: 'IAGI', country: 'Indonesia', logo: '' },
            { name: 'GSM', country: 'Malaysia', logo: '' },
            { name: 'GST', country: 'Thailand', logo: '' },
            { name: 'GSP', country: 'Philippines', logo: '' },
            { name: 'GSV', country: 'Vietnam', logo: '' },
            { name: 'GSJ', country: 'Japan', logo: '' },
            { name: 'GSK', country: 'Korea', logo: '' },
            { name: 'GSC', country: 'China', logo: '' },
        ];
    });
    const [savingAfgeoMembers, setSavingAfgeoMembers] = useState(false);

    // AFGEO Text Settings State
    const [afgeoText, setAfgeoText] = useState(() => {
        const data = getSettingValue('afgeo_text', null);
        if (data && typeof data === 'object') return data;
        return {
            section_label: 'OUR NETWORK',
            title: 'AFGEO Member',
            subtitle: 'Association of Federation of Geoscientists of East and Southeast Asia',
        };
    });
    const [savingAfgeoText, setSavingAfgeoText] = useState(false);

    // Custom Sections State (dynamic sections like AFGEO)
    const [customSections, setCustomSections] = useState(() => {
        const data = getSettingValue('custom_sections', null);
        if (data && Array.isArray(data)) return data;
        return [];
    });
    const [savingCustomSections, setSavingCustomSections] = useState(false);
    const [socialMedia, setSocialMedia] = useState(() => {
        const data = getSettingValue('social_media', null);
        if (data && typeof data === 'object') return data;
        return {
            instagram: 'https://www.instagram.com/iagi_official/',
            facebook: 'https://www.facebook.com/iagi.official',
            twitter: 'https://twitter.com/iagi_official',
            youtube: 'https://www.youtube.com/@iagi_official',
        };
    });
    const [savingSocialMedia, setSavingSocialMedia] = useState(false);
    const [heroBackground, setHeroBackground] = useState(() => {
        const data = getSettingValue('hero_background', null);
        if (data && typeof data === 'object') return data;
        return { url: '/hero-background1.mp4', type: 'video', filename: 'hero-background1.mp4' };
    });
    const [uploadingHero, setUploadingHero] = useState(false);
    const heroInputRef = useRef(null);
    const [heroText, setHeroText] = useState(() => {
        const data = getSettingValue('hero_text', null);
        if (data && typeof data === 'object') return data;
        return {
            title_line1: 'PIT IAGI',
            title_line2: 'GEOSEA XIX 2026',
            theme_label: 'CONFERENCE THEME',
            theme_text: 'Advancing Geological Sciences for Sustainable Development',
        };
    });
    const [savingHeroText, setSavingHeroText] = useState(false);
    const [heroLogo, setHeroLogo] = useState(() => {
        const data = getSettingValue('hero_logo', null);
        if (data && typeof data === 'object') return data;
        return { url: '/WhatsApp_Image_2025-12-29_at_19.37.46-removebg-preview.png', filename: 'default_logo.png' };
    });
    const [uploadingLogo, setUploadingLogo] = useState(false);
    const logoInputRef = useRef(null);
    const [heroLogosSecondary, setHeroLogosSecondary] = useState(() => {
        const data = getSettingValue('hero_logos_secondary', null);
        if (data && Array.isArray(data)) return data;
        return [];
    });
    const [uploadingLogoSecondary, setUploadingLogoSecondary] = useState(false);
    const logoSecondaryInputRef = useRef(null);
    const [deletingLogoIndex, setDeletingLogoIndex] = useState(null);

    // Submission Procedure State - Array of sections with title and items
    const [submissionProcedure, setSubmissionProcedure] = useState(() => {
        const data = getSettingValue('submission_procedure', null);
        // Support both old format (object with pendaftaran/abstract) and new format (array of sections)
        if (data && Array.isArray(data)) return data;
        if (data && typeof data === 'object' && data.pendaftaran) {
            // Convert old format to new format
            return [
                {
                    title: 'PENDAFTARAN',
                    items: data.pendaftaran || [],
                },
                {
                    title: 'SUBMISSION ABSTRACT',
                    items: data.abstract || [],
                },
            ];
        }
        return [
            {
                title: 'PENDAFTARAN',
                items: [
                    { text: 'Register on our platform with your email', link: '/register' },
                    { text: 'Complete your profile information', link: '/dashboard' },
                    { text: 'Choose your participation category', link: '/register' },
                    { text: 'Wait for account verification', link: '' },
                ],
            },
            {
                title: 'SUBMISSION ABSTRACT',
                items: [
                    { text: 'Download the abstract template from Resources', link: '#resources' },
                    { text: 'Prepare your abstract following the guidelines', link: '#resources' },
                    { text: 'Upload your abstract through the submission portal', link: '/dashboard' },
                    { text: 'Track your submission status in your dashboard', link: '/dashboard' },
                ],
            },
        ];
    });
    const [savingSubmissionProcedure, setSavingSubmissionProcedure] = useState(false);
    // FAQ/Submission Procedure Background
    const [faqBackground, setFaqBackground] = useState(() => {
        const data = getSettingValue('faq_background', null);
        if (data && typeof data === 'object') return data;
        return { url: '', filename: '' };
    });
    const [uploadingFaqBackground, setUploadingFaqBackground] = useState(false);
    // FAQ Text Settings State
    const [faqText, setFaqText] = useState(() => {
        const data = getSettingValue('faq_text', null);
        if (data && typeof data === 'object') return data;
        return {
            title: 'FREQUENTLY ASKED QUESTION',
            subtitle: 'Follow these simple steps to submit your abstract for the conference',
        };
    });
    const [savingFaqText, setSavingFaqText] = useState(false);

    // Form for submission deadline settings
    const { data: deadlineData, setData: setDeadlineData, post: postDeadline, processing: processingDeadline, errors: deadlineErrors } = useForm({
        submission_deadline_start: submissionSettings?.submission_deadline_start || '',
        submission_deadline_end: submissionSettings?.submission_deadline_end || '',
        submission_enabled: submissionSettings?.submission_enabled === '1',
    });

    const handleDeadlineSubmit = (e) => {
        e.preventDefault();
        postDeadline(route('admin.submission.settings.update'));
    };

    const handleTabChange = (event, newValue) => {
        setTabValue(newValue);
    };

    // Save Landing Page Theme (V1 Geologic 3D vs V2 Classic Original)
    const saveLandingTheme = async () => {
        setSavingLandingTheme(true);
        try {
            const response = await axios.post(route('admin.settings.saveLandingTheme'), {
                landing_theme: landingTheme,
            });
            if (response.data.success) {
                alert(
                    landingTheme === 'v1'
                        ? 'Tema V1 (Geologic 3D Interactive) berhasil diaktifkan di halaman utama!'
                        : 'Tema V2 (Classic Original) berhasil diaktifkan kembali di halaman utama!'
                );
                router.reload({ preserveScroll: true });
            } else {
                alert('Gagal menyimpan tema: ' + (response.data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Save landing theme failed:', error);
            alert('Gagal menyimpan tema: ' + (error.response?.data?.error || error.message));
        } finally {
            setSavingLandingTheme(false);
        }
    };

    // Save Countdown Timer
    const saveCountdown = async () => {
        setSavingCountdown(true);
        try {
            const response = await axios.post(route('admin.settings.saveCountdown'), {
                countdown_target_date: countdownDate,
                countdown_label: countdownLabel,
                countdown_sublabel: countdownSublabel,
                countdown_date_text: countdownDateText,
            });
            if (response.data.success) {
                alert('Countdown timer and abstract submission settings updated successfully!');
                router.reload({ preserveScroll: true });
            } else {
                alert('Failed to save countdown timer: ' + (response.data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Save failed:', error);
            alert('Failed to save countdown timer: ' + (error.response?.data?.error || error.message));
        } finally {
            setSavingCountdown(false);
        }
    };

    // Save Contact Information
    const saveContactInfo = () => {
        const settingId = getSettingId('contact_info');
        console.log('Saving contact info, settingId:', settingId);
        console.log('Contact info data:', contactInfo);

        if (!settingId) {
            alert('Contact info setting not found');
            console.error('Setting ID not found for contact_info');
            return;
        }

        setSavingContactInfo(true);

        router.patch(route('admin.settings.update', settingId), {
            value: JSON.stringify(contactInfo),
        }, {
            preserveScroll: true,
            onSuccess: () => {
                console.log('Contact info saved successfully');
                alert('Contact information updated successfully!');
                setSavingContactInfo(false);
            },
            onError: (errors) => {
                console.error('Save failed:', errors);
                alert('Failed to save contact information. Check console for details.');
                setSavingContactInfo(false);
            },
            onFinish: () => {
                setSavingContactInfo(false);
            },
        });
    };

    // Save Social Media Links
    const saveSocialMedia = () => {
        const settingId = getSettingId('social_media');

        setSavingSocialMedia(true);

        // If setting doesn't exist, create it via POST
        if (!settingId) {
            router.post(route('admin.settings.store'), {
                key: 'social_media',
                value: JSON.stringify(socialMedia),
                group: 'landing_page',
                type: 'json',
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    alert('Social media links saved successfully!');
                    setSavingSocialMedia(false);
                    router.reload({ preserveScroll: true });
                },
                onError: (errors) => {
                    console.error('Save failed:', errors);
                    alert('Failed to save social media links');
                    setSavingSocialMedia(false);
                },
            });
            return;
        }

        router.patch(route('admin.settings.update', settingId), {
            value: JSON.stringify(socialMedia),
        }, {
            preserveScroll: true,
            onSuccess: () => {
                alert('Social media links updated successfully!');
                setSavingSocialMedia(false);
            },
            onError: (errors) => {
                console.error('Save failed:', errors);
                alert('Failed to save social media links');
                setSavingSocialMedia(false);
            },
            onFinish: () => {
                setSavingSocialMedia(false);
            },
        });
    };

    // Save Keynote Speakers
    const saveSpeakers = async () => {
        const settingId = getSettingId('keynote_speakers');
        if (!settingId) {
            alert('Keynote speakers setting not found');
            return;
        }

        setSavingSpeakers(true);
        try {
            // Save speakers
            await router.patch(route('admin.settings.update', settingId), {
                value: JSON.stringify(speakers),
            }, {
                preserveScroll: true,
            });

            // Save speakers description
            const descSettingId = getSettingId('keynote_speakers_description');
            if (descSettingId) {
                await router.patch(route('admin.settings.update', descSettingId), {
                    value: speakersDescription,
                }, {
                    preserveScroll: true,
                });
            } else {
                // Create new setting if not exists
                await router.post(route('admin.settings.store'), {
                    key: 'keynote_speakers_description',
                    value: speakersDescription,
                }, {
                    preserveScroll: true,
                });
            }

            alert('Keynote speakers updated successfully!');
        } catch (error) {
            console.error('Save failed:', error);
            alert('Failed to save keynote speakers');
        } finally {
            setSavingSpeakers(false);
        }
    };

    // Official Day 1 Poster Speakers Preset
    const DAY1_OFFICIAL_SPEAKERS = [
        {
            name: 'Yuliot Tanjung*',
            title: 'Wakil Menteri Energi dan Sumber Daya Mineral',
            institution: 'Kementerian ESDM',
            session: 'Special Keynote Speech',
            role: 'Special Keynote',
            day: 'Day 1',
            photo: '/images/speakers/yuliot-tanjung.jpg',
        },
        {
            name: 'Sri Sultan Hamengkubuwana X*',
            title: 'Gubernur Daerah Istimewa Yogyakarta',
            institution: 'Pemda D.I. Yogyakarta',
            session: 'Special Keynote Speech',
            role: 'Special Keynote',
            day: 'Day 1',
            photo: '/images/speakers/sri-sultan-hb-x.jpg',
        },
        {
            name: 'STJ Budi Santoso',
            title: 'Chairman of IAGI',
            institution: 'Ikatan Ahli Geologi Indonesia (IAGI)',
            session: 'CEO Forum',
            role: 'Moderator',
            day: 'Day 1',
            photo: '/images/speakers/stj-budi-santoso.jpg',
        },
        {
            name: 'Maroef Sjamsoeddin',
            title: 'President Director MIND ID',
            institution: 'MIND ID',
            session: 'CEO Forum',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '/images/speakers/maroef-sjamsoeddin.jpg',
        },
        {
            name: 'Asep Samsul Arifin',
            title: 'Exploration Director PT Pertamina Hulu Energi (PHE)',
            institution: 'PT Pertamina Hulu Energi (PHE)',
            session: 'CEO Forum',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Ir. Yudistian Yunis, M.Eng.',
            title: 'President Director PT Geo Dipa Energi',
            institution: 'PT Geo Dipa Energi',
            session: 'CEO Forum',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '/images/speakers/yudistian-yunis.jpg',
        },
        {
            name: 'Rikky Rahmat Firdaus*',
            title: 'Deputy for Exploration, Development and Working Area Management',
            institution: 'SKK Migas',
            session: 'Special Session',
            role: 'Keynote Speaker',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Dr. N. Alit Ascaria, PhD',
            title: 'Geology Agency',
            institution: 'Badan Geologi Kementerian ESDM',
            session: 'Special Session',
            role: 'Moderator',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Feriyanto',
            title: 'Exploration Leadership',
            institution: 'MedcoEnergi',
            session: 'Special Session',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Resky Yustiawan',
            title: 'Exploration Executive',
            institution: 'PT Energi Mega Persada Tbk',
            session: 'Special Session',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Bayu Giriansyah',
            title: 'Exploration Manager',
            institution: 'Pertamina Hulu Energi',
            session: 'Special Session',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Dr.mont. Ir. Andy Yahya Al Hakim, S.T., M.T.',
            title: 'Secretary General MGEI',
            institution: 'MGEI',
            session: 'Panel Discussion 1',
            role: 'Moderator',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Dr. Asep Kurnia Permana',
            title: 'Direktur Pembinaan Pengusahaan Batubara',
            institution: 'Ditjen Minerba ESDM',
            session: 'Panel Discussion 1',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Ivan Crabb',
            title: 'VP Exploration & Exploitation',
            institution: 'Mubadala Energy',
            session: 'Panel Discussion 1',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '',
        },
        {
            name: 'Ahmad Yani',
            title: 'CEO PT PGE',
            institution: 'PT Pertamina Geothermal Energy Tbk',
            session: 'Panel Discussion 1',
            role: 'Speaker / Panelist',
            day: 'Day 1',
            photo: '',
        },
    ];

    // Official Day 2 Poster Speakers Preset (10 figures)
    const DAY2_OFFICIAL_SPEAKERS = [
        {
            name: 'Prof. Ir. Mega Fatimah Rosana, M.Sc., Ph.D.',
            title: 'Professor of Exploration Geology, UNPAD',
            institution: 'Universitas Padjadjaran (UNPAD)',
            session: 'Panel Discussion 2',
            role: 'Moderator',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Dr. Ir. Carolus Prasetyadi, M.Sc.',
            title: 'Geopark Expert / Lead',
            institution: 'Geopark Yogyakarta',
            session: 'Panel Discussion 2',
            role: 'Speaker / Panelist',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Narongrit Thungprue',
            title: 'Expert UGGp Satun (Thailand)',
            institution: 'UNESCO Global Geopark Satun',
            session: 'Panel Discussion 2',
            role: 'Speaker / Panelist',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Leo T. Virtucio',
            title: 'Vice-Chairperson National Geopark Committee',
            institution: 'National Geopark Committee (Philippines)',
            session: 'Panel Discussion 2',
            role: 'Speaker / Panelist',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Dr. Priatin Hadi Wijaya, S.T., M.T.*',
            title: 'Director of Geothermal',
            institution: 'Ditjen EBTKE Kementerian ESDM',
            session: 'Special Session',
            role: 'Keynote Speaker',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Dr. Lana Saria, S.Si., M.Si.',
            title: 'Head of Badan Geologi',
            institution: 'Badan Geologi Kementerian ESDM',
            session: 'Panel Discussion 3',
            role: 'Keynote Speaker',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Prof Dr. Ir. Eko Teguh Paripurno, M.T',
            title: 'Center of Disaster Management Studies UPNVY',
            institution: 'UPN "Veteran" Yogyakarta',
            session: 'Panel Discussion 3',
            role: 'Moderator',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Dr. Nelly Florida Riama, M.Si.',
            title: 'Deputy for Geophysics BMKG',
            institution: 'BMKG',
            session: 'Panel Discussion 3',
            role: 'Speaker / Panelist',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Noer Isrodin Muchlisin',
            title: 'Direktur Kesiapsiagaan BASARNAS',
            institution: 'BASARNAS',
            session: 'Panel Discussion 3',
            role: 'Speaker / Panelist',
            day: 'Day 2',
            photo: '',
        },
        {
            name: 'Prof. Dr. Eng. IR. Wahyu Wilopo, S.T., M.Eng., IPM',
            title: 'Geotechnical and Disaster Expert UGM',
            institution: 'Universitas Gadjah Mada (UGM)',
            session: 'Panel Discussion 3',
            role: 'Speaker / Panelist',
            day: 'Day 2',
            photo: '',
        },
    ];

    const ALL_OFFICIAL_SPEAKERS = [...DAY1_OFFICIAL_SPEAKERS, ...DAY2_OFFICIAL_SPEAKERS];

    // Add new speaker
    const addSpeaker = () => {
        setSpeakers([...speakers, {
            name: '',
            title: '',
            photo: '',
            institution: '',
            day: 'Day 1',
            session: 'Special Keynote Speech',
            role: 'Speaker / Panelist',
        }]);
    };

    // Load all 25 official speakers (Day 1 + Day 2)
    const loadAllOfficialSpeakers = () => {
        if (speakers.length > 0 && speakers.some(s => s.name && s.name.trim() !== '')) {
            if (!confirm('Apakah Anda ingin memuat seluruh 25 Pembicara Day 1 & Day 2 sesuai poster resmi? Foto pembicara yang sudah ada akan tetap dipertahankan jika nama cocok.')) {
                return;
            }
        }
        const merged = ALL_OFFICIAL_SPEAKERS.map(official => {
            const cleanName = official.name.replace('*', '').toLowerCase().trim();
            const existing = speakers.find(s => s.name && s.name.toLowerCase().includes(cleanName));
            return {
                ...official,
                day: official.day || 'Day 1',
                photo: existing && existing.photo ? existing.photo : (official.photo || ''),
            };
        });
        setSpeakers(merged);
    };

    // Load 15 official speakers from poster Day 1 (keeps Day 2 speakers intact)
    const loadOfficialDay1Speakers = () => {
        if (speakers.length > 0 && speakers.some(s => s.name && s.name.trim() !== '')) {
            if (!confirm('Apakah Anda ingin memuat 15 Pembicara Day 1 sesuai poster resmi? Pembicara Day 2 dan foto yang sudah ada tidak akan hilang.')) {
                return;
            }
        }
        const existingDay2 = speakers.filter(s => s.day === 'Day 2');
        const mergedDay1 = DAY1_OFFICIAL_SPEAKERS.map(official => {
            const cleanName = official.name.replace('*', '').toLowerCase().trim();
            const existing = speakers.find(s => s.name && s.name.toLowerCase().includes(cleanName));
            return {
                ...official,
                day: 'Day 1',
                photo: existing && existing.photo ? existing.photo : (official.photo || ''),
            };
        });
        setSpeakers([...mergedDay1, ...existingDay2]);
    };

    // Load 10 official speakers from poster Day 2 (keeps Day 1 speakers intact)
    const loadOfficialDay2Speakers = () => {
        if (speakers.length > 0 && speakers.some(s => s.name && s.name.trim() !== '')) {
            if (!confirm('Apakah Anda ingin memuat 10 Pembicara Day 2 sesuai poster resmi? Pembicara Day 1 dan foto yang sudah ada tidak akan hilang.')) {
                return;
            }
        }
        const existingDay1 = speakers.filter(s => (s.day || 'Day 1') !== 'Day 2');
        const mergedDay2 = DAY2_OFFICIAL_SPEAKERS.map(official => {
            const cleanName = official.name.replace('*', '').toLowerCase().trim();
            const existing = speakers.find(s => s.name && s.name.toLowerCase().includes(cleanName));
            return {
                ...official,
                day: 'Day 2',
                photo: existing && existing.photo ? existing.photo : (official.photo || ''),
            };
        });
        setSpeakers([...existingDay1, ...mergedDay2]);
    };

    // Remove speaker
    const removeSpeaker = (index) => {
        if (confirm('Are you sure you want to remove this speaker?')) {
            const updatedSpeakers = speakers.filter((_, i) => i !== index);
            setSpeakers(updatedSpeakers);
        }
    };

    // Save Sponsors
    const saveSponsors = () => {
        const settingId = getSettingId('sponsors');
        if (!settingId) {
            alert('Sponsors setting not found');
            return;
        }

        setSavingSponsors(true);

        // Save sponsors using Inertia router with hardcoded URL
        router.patch(`/admin/settings/${settingId}`, {
            value: JSON.stringify(sponsors),
        }, {
            preserveScroll: true,
            onSuccess: () => {
                // After sponsors saved, save description
                const descSettingId = getSettingId('sponsors_description');
                if (descSettingId) {
                    router.patch(`/admin/settings/${descSettingId}`, {
                        value: sponsorsDescription,
                    }, {
                        preserveScroll: true,
                        onSuccess: () => {
                            setSavingSponsors(false);
                            alert('Sponsors saved successfully!');
                        },
                        onError: (errors) => {
                            setSavingSponsors(false);
                            console.error('Description save error:', errors);
                            alert('Sponsors saved, but description failed.');
                        },
                    });
                } else {
                    router.post('/admin/settings', {
                        key: 'sponsors_description',
                        value: sponsorsDescription,
                    }, {
                        preserveScroll: true,
                        onSuccess: () => {
                            setSavingSponsors(false);
                            alert('Sponsors saved successfully!');
                        },
                        onError: () => {
                            setSavingSponsors(false);
                            alert('Sponsors saved, but description failed.');
                        },
                    });
                }
            },
            onError: (errors) => {
                setSavingSponsors(false);
                console.error('Sponsors save error:', errors);
                alert('Failed to save sponsors.');
            },
        });
    };

    // Save AFGEO Members
    const saveAfgeoMembers = async () => {
        setSavingAfgeoMembers(true);
        try {
            const settingId = getSettingId('afgeo_members');
            if (settingId) {
                await router.patch(route('admin.settings.update', settingId), {
                    value: JSON.stringify(afgeoMembers),
                }, {
                    preserveScroll: true,
                });
            } else {
                await router.post(route('admin.settings.store'), {
                    key: 'afgeo_members',
                    value: JSON.stringify(afgeoMembers),
                    type: 'json',
                }, {
                    preserveScroll: true,
                });
            }
            alert('AFGEO Members saved successfully!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to save AFGEO Members');
        } finally {
            setSavingAfgeoMembers(false);
        }
    };

    // Add new AFGEO member
    const addAfgeoMember = () => {
        setAfgeoMembers([...afgeoMembers, { name: '', country: '', logo: '' }]);
    };

    // Remove AFGEO member
    const removeAfgeoMember = (index) => {
        if (confirm('Are you sure you want to remove this member?')) {
            const updated = afgeoMembers.filter((_, i) => i !== index);
            setAfgeoMembers(updated);
        }
    };

    // Handle AFGEO member logo upload
    const handleAfgeoMemberLogoUpload = async (index, file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('logo', file);
        formData.append('index', index);

        try {
            const response = await axios.post('/admin/settings/afgeo-member-logo', formData, {
                headers: { 'Content-Type': 'multipart/form-data' },
            });

            if (response.data.success) {
                const updated = [...afgeoMembers];
                updated[index].logo = response.data.logo_url;
                setAfgeoMembers(updated);
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('Failed to upload logo');
        }
    };

    // Handle speaker photo upload (supports click and drag & drop)
    const handleSpeakerPhotoUpload = async (index, file) => {
        if (!file) return;

        if (!file.type || !file.type.startsWith('image/')) {
            alert('File harus berupa format gambar (JPG, PNG, GIF, WebP).');
            return;
        }

        setUploading(true);

        try {
            // Auto-save speakers state first if new speaker card hasn't been written to DB
            const speakersInDB = getSettingValue('keynote_speakers', []);
            if (index >= speakersInDB.length) {
                try {
                    await axios.post(route('admin.settings.store'), {
                        key: 'keynote_speakers',
                        value: JSON.stringify(speakers),
                        group: 'landing_page',
                        type: 'json'
                    });
                } catch (saveErr) {
                    console.warn('Auto-save speakers before photo upload:', saveErr);
                }
            }

            const formData = new FormData();
            formData.append('photo', file);
            formData.append('index', index);
            formData.append('speakers', JSON.stringify(speakers));

            const response = await axios.post(route('admin.settings.uploadSpeakerPhoto'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                }
            });

            if (response.data.success) {
                const newSpeakers = [...speakers];
                if (!newSpeakers[index]) {
                    newSpeakers[index] = { name: '', title: '', photo: '', institution: '' };
                }
                newSpeakers[index].photo = response.data.photo_url;
                setSpeakers(newSpeakers);
            } else {
                alert('Upload failed: ' + (response.data.error || 'Unknown error'));
            }
        } catch (error) {
            console.error('Upload error:', error);
            alert('Failed to upload photo: ' + (error.response?.data?.error || error.message));
        } finally {
            setUploading(false);
        }
    };

    // Handle sponsor logo upload (supports click and drag & drop)
    const handleSponsorLogoUpload = async (index, file) => {
        if (!file) return;

        if (!file.type || !file.type.startsWith('image/')) {
            alert('File harus berupa format gambar (JPG, PNG, SVG, WebP).');
            return;
        }

        const formData = new FormData();
        formData.append('logo', file);
        formData.append('index', index);

        setUploading(true);
        try {
            const sponsorsInDB = getSettingValue('sponsors', []);
            if (index >= sponsorsInDB.length) {
                try {
                    await axios.post(route('admin.settings.store'), {
                        key: 'sponsors',
                        value: JSON.stringify(sponsors),
                        group: 'landing_page',
                        type: 'json'
                    });
                } catch (saveErr) {
                    console.warn('Auto-save sponsors before logo upload:', saveErr);
                }
            }

            const response = await axios.post(route('admin.settings.uploadSponsorLogo'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                const newSponsors = [...sponsors];
                if (!newSponsors[index]) {
                    newSponsors[index] = { name: '', logo: '', category: 'silver' };
                }
                newSponsors[index].logo = response.data.logo_url;
                setSponsors(newSponsors);
            }
        } catch (error) {
            console.error('Logo upload failed:', error);
            alert('Failed to upload logo: ' + (error.response?.data?.error || error.message));
        } finally {
            setUploading(false);
        }
    };

    // Handle resource file upload
    const handleResourceFileUpload = async (title, description, file, resourceIndex = null) => {
        if (!file || !title) {
            alert('Please provide a title and select a file');
            return false;
        }

        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', title);
        formData.append('description', description || '');
        if (resourceIndex !== null) {
            formData.append('resource_index', resourceIndex);
        }

        setUploading(true);
        try {
            const response = await axios.post(route('admin.settings.uploadResourceFile'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                // Update resources state
                let newResources = [...resources];
                if (resourceIndex !== null) {
                    // Update specific slot
                    newResources[resourceIndex] = response.data.resource;
                } else {
                    // Append new resource
                    newResources.push(response.data.resource);
                }
                setResources(newResources);

                // Reload page to refresh all Inertia props (including Landing Page)
                router.reload({ preserveScroll: true });

                alert('Resource uploaded successfully! Landing Page will be updated.');
                return true;
            }
        } catch (error) {
            console.error('Resource upload error:', error);
            alert('Failed to upload resource');
        } finally {
            setUploading(false);
        }
        return false;
    };

    // Handle resource delete
    const handleResourceDelete = (index) => {
        if (confirm('Are you sure you want to delete this resource?')) {
            const newResources = resources.filter((_, i) => i !== index);
            setResources(newResources);

            // Save to database
            const settingId = getSettingId('resources');
            if (settingId) {
                router.patch(route('admin.settings.update', settingId), {
                    value: JSON.stringify(newResources),
                }, {
                    preserveScroll: true,
                    onSuccess: () => {
                        alert('Resource deleted successfully!');
                    },
                });
            }
        }
    };

    // Handle save resources (metadata only, no file upload required)
    const handleSaveResources = async () => {
        try {
            const response = await axios.post(route('admin.settings.saveResources'), {
                resources: resources
            });

            if (response.data.success) {
                setResources(response.data.resources);
                router.reload({ preserveScroll: true });
                alert('Resources saved successfully!');
            }
        } catch (error) {
            console.error('Save resources error:', error);
            alert('Failed to save resources');
        }
    };

    // Save Resources Text Settings
    const saveResourcesText = async () => {
        setSavingResourcesText(true);
        try {
            const settingId = getSettingId('resources_text');
            if (settingId) {
                await router.patch(route('admin.settings.update', settingId), {
                    value: JSON.stringify(resourcesText),
                }, {
                    preserveScroll: true,
                });
            } else {
                await router.post(route('admin.settings.store'), {
                    key: 'resources_text',
                    value: JSON.stringify(resourcesText),
                    type: 'json',
                }, {
                    preserveScroll: true,
                });
            }
            alert('Resources text settings saved successfully!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to save resources text settings');
        } finally {
            setSavingResourcesText(false);
        }
    };

    // Save FAQ Text Settings
    const saveFaqText = async () => {
        setSavingFaqText(true);
        try {
            const settingId = getSettingId('faq_text');
            if (settingId) {
                await router.patch(route('admin.settings.update', settingId), {
                    value: JSON.stringify(faqText),
                }, {
                    preserveScroll: true,
                });
            } else {
                await router.post(route('admin.settings.store'), {
                    key: 'faq_text',
                    value: JSON.stringify(faqText),
                    type: 'json',
                }, {
                    preserveScroll: true,
                });
            }
            alert('FAQ text settings saved successfully!');
        } catch (error) {
            console.error('Save error:', error);
            alert('Failed to save FAQ text settings');
        } finally {
            setSavingFaqText(false);
        }
    };

    // Handle timeline delete
    const handleTimelineDelete = (index) => {
        if (confirm('Are you sure you want to delete this timeline event?')) {
            const newTimeline = timeline.filter((_, i) => i !== index);
            setTimeline(newTimeline);
        }
    };

    // Handle save timeline
    const handleSaveTimeline = async () => {
        try {
            const response = await axios.post(route('admin.settings.saveTimeline'), {
                timeline: timeline
            });

            if (response.data.success) {
                setTimeline(response.data.timeline);
                router.reload({ preserveScroll: true });
                alert('Timeline saved successfully!');
            }
        } catch (error) {
            console.error('Save timeline error:', error);
            alert('Failed to save timeline: ' + (error.response?.data?.error || error.message));
        }
    };

    // Save hero text settings
    const saveHeroText = async () => {
        setSavingHeroText(true);
        try {
            await axios.post(route('admin.settings.saveHeroText'), {
                hero_text: heroText,
            });
            router.reload({ preserveScroll: true });
            alert('Hero text saved successfully!');
        } catch (error) {
            console.error('Save hero text error:', error);
            alert('Failed to save hero text: ' + (error.response?.data?.error || error.message));
        } finally {
            setSavingHeroText(false);
        }
    };

    // Handle hero logo upload
    const handleHeroLogoUpload = async (file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('hero_logo', file);

        setUploadingLogo(true);
        try {
            const response = await axios.post(route('admin.settings.uploadHeroLogo'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                setHeroLogo(response.data.hero_logo);
                router.reload({ preserveScroll: true });
                alert('Hero logo uploaded successfully!');
            }
        } catch (error) {
            console.error('Hero logo upload error:', error);
            alert('Failed to upload hero logo: ' + (error.response?.data?.error || error.message));
        } finally {
            setUploadingLogo(false);
        }
    };

    // Handle secondary hero logo upload (add to array)
    const handleHeroLogoSecondaryUpload = async (file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('hero_logo_secondary', file);

        setUploadingLogoSecondary(true);
        try {
            const response = await axios.post(route('admin.settings.uploadHeroLogoSecondary'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                setHeroLogosSecondary(response.data.hero_logos_secondary);
                alert('Secondary logo added successfully!');
            }
        } catch (error) {
            console.error('Secondary logo upload error:', error);
            alert('Failed to upload secondary logo: ' + (error.response?.data?.error || error.message));
        } finally {
            setUploadingLogoSecondary(false);
        }
    };

    // Handle delete secondary logo
    const handleDeleteLogoSecondary = async (index) => {
        if (!confirm('Are you sure you want to delete this logo?')) return;

        setDeletingLogoIndex(index);
        try {
            const response = await axios.post(route('admin.settings.deleteHeroLogoSecondary'), {
                index: index,
            });

            if (response.data.success) {
                setHeroLogosSecondary(response.data.hero_logos_secondary);
                alert('Secondary logo deleted successfully!');
            }
        } catch (error) {
            console.error('Delete logo error:', error);
            alert('Failed to delete logo: ' + (error.response?.data?.error || error.message));
        } finally {
            setDeletingLogoIndex(null);
        }
    };

    // Handle hero background upload
    const handleHeroBackgroundUpload = async (file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('hero_background', file);

        setUploadingHero(true);
        try {
            const response = await axios.post(route('admin.settings.uploadHeroBackground'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                setHeroBackground(response.data.hero_background);
                router.reload({ preserveScroll: true });
                alert('Hero background uploaded successfully!');
            }
        } catch (error) {
            console.error('Hero background upload error:', error);
            alert('Failed to upload hero background: ' + (error.response?.data?.error || error.message));
        } finally {
            setUploadingHero(false);
        }
    };

    // Update speaker
    const updateSpeaker = (index, field, value) => {
        const newSpeakers = [...speakers];
        newSpeakers[index][field] = value;
        setSpeakers(newSpeakers);
    };

    // Update sponsor
    const updateSponsor = (index, field, value) => {
        const newSponsors = [...sponsors];
        newSponsors[index][field] = value;
        setSponsors(newSponsors);
    };

    // Add sponsor
    const addSponsor = () => {
        setSponsors([...sponsors, { name: '', logo: '', category: 'Exhibition', website: '' }]);
    };

    // Remove sponsor
    const removeSponsor = (index) => {
        const newSponsors = sponsors.filter((_, i) => i !== index);
        setSponsors(newSponsors);
    };

    // ── Partners CRUD ──
    const addPartner = () => {
        setPartners([...partners, { name: '', poster: '', url: '' }]);
    };

    const removePartner = (index) => {
        const updated = partners.filter((_, i) => i !== index);
        setPartners(updated);
    };

    const updatePartner = (index, field, value) => {
        const updated = [...partners];
        updated[index][field] = value;
        setPartners(updated);
    };

    const handlePartnerPosterUpload = async (index, file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('poster', file);
        formData.append('index', index);

        setUploading(true);
        try {
            const response = await axios.post(route('admin.settings.uploadPartnerPoster'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                const updated = [...partners];
                updated[index].poster = response.data.poster_url;
                setPartners(updated);
            }
        } catch (error) {
            console.error('Partner poster upload failed:', error);
            alert('Failed to upload poster');
        } finally {
            setUploading(false);
        }
    };

    const savePartners = () => {
        const settingId = getSettingId('partners');

        setSavingPartners(true);

        if (!settingId) {
            // Create new setting
            router.post(route('admin.settings.store'), {
                key: 'partners',
                value: JSON.stringify(partners),
                group: 'landing_page',
                type: 'json',
            }, {
                preserveScroll: true,
                onSuccess: () => {
                    setSavingPartners(false);
                    alert('Partners saved successfully!');
                    router.reload({ preserveScroll: true });
                },
                onError: (errors) => {
                    setSavingPartners(false);
                    console.error('Partners save error:', errors);
                    alert('Failed to save partners.');
                },
            });
            return;
        }

        router.patch(`/admin/settings/${settingId}`, {
            value: JSON.stringify(partners),
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSavingPartners(false);
                alert('Partners saved successfully!');
            },
            onError: (errors) => {
                setSavingPartners(false);
                console.error('Partners save error:', errors);
                alert('Failed to save partners.');
            },
        });
    };

    // Update submission procedure item (now uses section index)
    const updateSubmissionProcedure = (sectionIndex, itemIndex, field, value) => {
        const newProcedure = [...submissionProcedure];
        newProcedure[sectionIndex].items[itemIndex][field] = value;
        setSubmissionProcedure(newProcedure);
    };

    // Update section title
    const updateSectionTitle = (sectionIndex, title) => {
        const newProcedure = [...submissionProcedure];
        newProcedure[sectionIndex].title = title;
        setSubmissionProcedure(newProcedure);
    };

    // Add submission procedure item to section
    const addSubmissionProcedureItem = (sectionIndex) => {
        const newProcedure = [...submissionProcedure];
        newProcedure[sectionIndex].items = [...newProcedure[sectionIndex].items, { text: '', link: '', filename: '' }];
        setSubmissionProcedure(newProcedure);
    };

    // Remove submission procedure item from section
    const removeSubmissionProcedureItem = (sectionIndex, itemIndex) => {
        const newProcedure = [...submissionProcedure];
        newProcedure[sectionIndex].items = newProcedure[sectionIndex].items.filter((_, i) => i !== itemIndex);
        setSubmissionProcedure(newProcedure);
    };

    // Add new section
    const addSubmissionProcedureSection = () => {
        setSubmissionProcedure([
            ...submissionProcedure,
            {
                title: 'NEW SECTION',
                items: [{ text: '', link: '', filename: '' }],
            },
        ]);
    };

    // Remove section
    const removeSubmissionProcedureSection = (sectionIndex) => {
        if (submissionProcedure.length <= 1) return;
        setSubmissionProcedure(submissionProcedure.filter((_, i) => i !== sectionIndex));
    };

    // Save submission procedure settings
    const saveSubmissionProcedure = () => {
        setSavingSubmissionProcedure(true);
        router.patch(route('admin.settings.update', 'submission_procedure'), {
            value: JSON.stringify(submissionProcedure),
        }, {
            preserveScroll: true,
            onSuccess: () => {
                setSavingSubmissionProcedure(false);
                alert('Submission procedure settings saved successfully!');
            },
            onError: (errors) => {
                setSavingSubmissionProcedure(false);
                console.error('Save errors:', errors);
                alert('Failed to save submission procedure settings');
            },
            onFinish: () => {
                setSavingSubmissionProcedure(false);
            }
        });
    };

    // Handle PDF upload for submission procedure
    const [uploadingProcedurePdf, setUploadingProcedurePdf] = useState(null);
    const handleSubmissionProcedurePdfUpload = async (sectionIndex, itemIndex, file) => {
        if (!file) return;

        const formData = new FormData();
        formData.append('file', file);
        formData.append('title', submissionProcedure[sectionIndex].items[itemIndex].text || `procedure_${sectionIndex}_${itemIndex}`);
        formData.append('description', `${submissionProcedure[sectionIndex].title} Step ${itemIndex + 1}`);

        setUploadingProcedurePdf(`${sectionIndex}_${itemIndex}`);
        try {
            const response = await axios.post(route('admin.settings.uploadResourceFile'), formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                // Update the link with the uploaded file URL
                const newProcedure = [...submissionProcedure];
                newProcedure[sectionIndex].items[itemIndex].link = response.data.resource.file_url;
                newProcedure[sectionIndex].items[itemIndex].filename = response.data.resource.title + '.' + response.data.resource.file_type;
                setSubmissionProcedure(newProcedure);
                alert('PDF uploaded successfully! Click Save to persist changes.');
            }
        } catch (error) {
            console.error('PDF upload error:', error);
            alert('Failed to upload PDF: ' + (error.response?.data?.error || error.message));
        } finally {
            setUploadingProcedurePdf(null);
        }
    };

    // Compress image client-side before upload (stays under PHP 2MB limit)
    const compressImage = (file, maxWidth = 1920, quality = 0.7) => {
        return new Promise((resolve) => {
            // If file is already small enough, skip compression
            if (file.size <= 1.8 * 1024 * 1024) {
                resolve(file);
                return;
            }

            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let { width, height } = img;

                    // Scale down if larger than maxWidth
                    if (width > maxWidth) {
                        height = (height * maxWidth) / width;
                        width = maxWidth;
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    canvas.toBlob(
                        (blob) => {
                            const compressedFile = new File([blob], file.name, {
                                type: 'image/jpeg',
                                lastModified: Date.now(),
                            });
                            console.log(`Compressed: ${(file.size / 1024 / 1024).toFixed(2)}MB → ${(compressedFile.size / 1024 / 1024).toFixed(2)}MB`);
                            resolve(compressedFile);
                        },
                        'image/jpeg',
                        quality
                    );
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    };

    // Handle FAQ background upload
    const handleFaqBackgroundUpload = async (file) => {
        if (!file) return;

        setUploadingFaqBackground(true);
        try {
            // Compress image before upload
            const compressedFile = await compressImage(file);

            const formData = new FormData();
            formData.append('background', compressedFile);

            const response = await axios.post('/admin/settings/faq-background', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });

            if (response.data.success) {
                setFaqBackground({
                    url: response.data.background_url,
                    filename: file.name,
                });
                alert('FAQ background uploaded successfully!');
            }
        } catch (error) {
            console.error('FAQ background upload error:', error);
            alert('Failed to upload background: ' + (error.response?.data?.error || error.message));
        } finally {
            setUploadingFaqBackground(false);
        }
    };

    // Remove FAQ background
    const removeFaqBackground = async () => {
        if (confirm('Are you sure you want to remove the FAQ background?')) {
            try {
                const settingId = getSettingId('faq_background');
                if (settingId) {
                    await router.patch(route('admin.settings.update', settingId), {
                        value: JSON.stringify({ url: '', filename: '' }),
                    }, {
                        preserveScroll: true,
                    });
                }
                setFaqBackground({ url: '', filename: '' });
                alert('FAQ background removed successfully!');
            } catch (error) {
                console.error('Remove FAQ background error:', error);
                alert('Failed to remove background');
            }
        }
    };

    // Save Landing Page Settings
    const saveLandingPageSettings = async () => {
        // Implementation for saving settings
        // This would typically make PATCH requests to update each setting
        alert('Save functionality to be implemented with PATCH requests to update settings');
    };

    return (
        <SidebarLayout>
            <Head title="Settings" />

            <Box sx={{ p: { xs: 2, sm: 3, md: 3.5 }, maxWidth: '1200px', margin: '0 auto', minHeight: '100vh', bgcolor: c.surfaceBg }}>
                {/* Header */}
                <Box sx={{ mb: 3 }}>
                    <Typography variant="h4" sx={{ fontWeight: 800, color: c.textPrimary, fontSize: { xs: '1.5rem', sm: '1.85rem' }, letterSpacing: '-0.02em' }}>
                        System Settings ⚙️
                    </Typography>
                    <Typography variant="body2" sx={{ color: c.textMuted, mt: 0.5 }}>Configure your landing page and submission settings</Typography>
                </Box>

                <Card elevation={0} sx={{ borderRadius: '16px', border: `1px solid ${c.cardBorder}`, bgcolor: c.cardBg, overflow: 'hidden' }}>
                    <Tabs
                        value={tabValue}
                        onChange={handleTabChange}
                        sx={{
                            borderBottom: `1px solid ${c.cardBorder}`,
                            px: 2,
                            bgcolor: isDark ? 'rgba(0,0,0,0.1)' : '#f9fafb',
                            '& .MuiTab-root': {
                                textTransform: 'none',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                color: c.textMuted,
                                borderRadius: '8px 8px 0 0',
                                py: 1.5,
                            },
                            '& .Mui-selected': {
                                color: '#1abc9c',
                            },
                            '& .MuiTabs-indicator': {
                                backgroundColor: '#1abc9c',
                                height: 3,
                                borderRadius: '3px 3px 0 0',
                            },
                        }}
                    >
                        <Tab label="Landing Page Settings" />
                        <Tab label="Submission Deadline" />
                        <Tab label="Pricing Settings" />
                        <Tab label="Payment Gateway" />
                        <Tab label="Menu Visibility" />
                        <Tab label="Dashboard Announcement" />
                        <Tab label="Visitor Tickets" />
                    </Tabs>

                    {/* Landing Page Settings Tab */}
                    <TabPanel value={tabValue} index={0}>
                        <Box sx={{ p: 3 }}>
                            <Stack spacing={4}>
                                {/* Landing Page Theme V1 / V2 Switcher */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent sx={{ p: 3 }}>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 1.5, mb: 2 }}>
                                            <Box>
                                                <Typography variant="h6" sx={sectionTitleSx}>
                                                    🎨 Tema Landing Page (V1 / V2)
                                                </Typography>
                                                <Typography variant="body2" color="text.secondary">
                                                    Pilih tampilan utama halaman depan website. Anda dapat beralih instan antara Tema V1 (Geologic 3D Baru) dan Tema V2 (Classic Lama) kapan saja tanpa deploy ulang.
                                                </Typography>
                                            </Box>
                                            <Chip
                                                size="small"
                                                label={landingTheme === 'v1' ? 'Terpilih: Tema V1 (Geologic 3D)' : 'Terpilih: Tema V2 (Classic Original)'}
                                                sx={{
                                                    fontWeight: 700,
                                                    bgcolor: landingTheme === 'v1' ? 'rgba(16, 185, 129, 0.14)' : 'rgba(59, 130, 246, 0.14)',
                                                    color: landingTheme === 'v1' ? '#059669' : '#2563eb',
                                                    border: landingTheme === 'v1' ? '1px solid rgba(16, 185, 129, 0.35)' : '1px solid rgba(59, 130, 246, 0.35)',
                                                }}
                                            />
                                        </Box>

                                        <Box
                                            sx={{
                                                display: 'grid',
                                                gridTemplateColumns: { xs: '1fr', md: 'repeat(2, 1fr)' },
                                                gap: 2,
                                                mb: 2.5,
                                            }}
                                        >
                                            {[
                                                {
                                                    id: 'v1',
                                                    badge: 'TEMA V1 • BARU',
                                                    title: 'Geologic 3D Interactive',
                                                    desc: 'Desain dark obsidian modern dengan 3D WebGL Gunung Merapi, Scroll Masking, Zoom Parallax, serta Galeri Dokumentasi & Film Resmi 2026.',
                                                    previewBg: 'linear-gradient(135deg, #030d0b 0%, #09352b 60%, #10b981 100%)',
                                                    accent: '#10b981',
                                                },
                                                {
                                                    id: 'v2',
                                                    badge: 'TEMA V2 • ORIGINAL',
                                                    title: 'Classic Light (Versi Lama)',
                                                    desc: 'Desain terang klasik versi awal — pilih ini kapan saja untuk langsung mengembalikan tampilan lama apabila klien lebih cocok dengan versi klasik.',
                                                    previewBg: 'linear-gradient(135deg, #f8fafc 0%, #e6f7f4 55%, #094d42 100%)',
                                                    accent: '#0d9488',
                                                },
                                            ].map((opt) => {
                                                const selected = landingTheme === opt.id;
                                                return (
                                                    <Box
                                                        key={opt.id}
                                                        onClick={() => setLandingTheme(opt.id)}
                                                        sx={{
                                                            p: 2.2,
                                                            height: '100%',
                                                            borderRadius: 2.5,
                                                            cursor: 'pointer',
                                                            border: selected
                                                                ? `2px solid ${opt.accent}`
                                                                : `1px solid ${isDark ? 'rgba(255,255,255,0.12)' : '#e2e8f0'}`,
                                                            bgcolor: selected
                                                                ? isDark
                                                                    ? 'rgba(16, 185, 129, 0.12)'
                                                                    : 'rgba(16, 185, 129, 0.06)'
                                                                : isDark
                                                                    ? 'rgba(255,255,255,0.02)'
                                                                    : '#ffffff',
                                                            transition: 'all 0.2s ease',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            justifyContent: 'space-between',
                                                            '&:hover': {
                                                                borderColor: opt.accent,
                                                            },
                                                        }}
                                                    >
                                                        <Box>
                                                            <Box
                                                                sx={{
                                                                    height: 54,
                                                                    borderRadius: 1.8,
                                                                    background: opt.previewBg,
                                                                    mb: 1.6,
                                                                    px: 1.5,
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    justifyContent: 'space-between',
                                                                    border: '1px solid rgba(255,255,255,0.12)',
                                                                }}
                                                            >
                                                                <Chip
                                                                    size="small"
                                                                    label={opt.badge}
                                                                    sx={{
                                                                        height: 22,
                                                                        fontSize: '0.68rem',
                                                                        fontWeight: 800,
                                                                        bgcolor: 'rgba(3, 13, 11, 0.78)',
                                                                        color: '#ffffff',
                                                                    }}
                                                                />
                                                                {selected && (
                                                                    <Chip
                                                                        size="small"
                                                                        icon={<CheckIcon sx={{ fontSize: '14px !important', color: '#ffffff !important' }} />}
                                                                        label="DIPILIH"
                                                                        sx={{
                                                                            height: 22,
                                                                            fontSize: '0.68rem',
                                                                            fontWeight: 800,
                                                                            bgcolor: opt.accent,
                                                                            color: '#ffffff',
                                                                        }}
                                                                    />
                                                                )}
                                                            </Box>
                                                            <Typography sx={{ fontWeight: 800, fontSize: '1rem', mb: 0.5 }}>
                                                                {opt.title}
                                                            </Typography>
                                                            <Typography variant="body2" color="text.secondary" sx={{ fontSize: '0.82rem', lineHeight: 1.55, mb: 1.8 }}>
                                                                {opt.desc}
                                                            </Typography>
                                                        </Box>

                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                                            <Button
                                                                component="a"
                                                                href={`/?theme=${opt.id}`}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                size="small"
                                                                variant="outlined"
                                                                onClick={(e) => e.stopPropagation()}
                                                                sx={{
                                                                    textTransform: 'none',
                                                                    fontWeight: 700,
                                                                    fontSize: '0.76rem',
                                                                    borderRadius: 1.5,
                                                                    borderColor: opt.accent,
                                                                    color: opt.accent,
                                                                }}
                                                            >
                                                                Preview {opt.id.toUpperCase()} ↗
                                                            </Button>
                                                            <Typography sx={{ fontSize: '0.75rem', fontWeight: 700, color: selected ? opt.accent : 'text.secondary' }}>
                                                                {selected ? '✓ Siap Diterapkan' : 'Klik untuk pilih'}
                                                            </Typography>
                                                        </Box>
                                                    </Box>
                                                );
                                            })}
                                        </Box>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                            <Button
                                                variant="contained"
                                                onClick={saveLandingTheme}
                                                disabled={savingLandingTheme}
                                                sx={tealBtnSx}
                                            >
                                                {savingLandingTheme ? 'Menyimpan...' : 'Simpan & Terapkan Tema'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Countdown Timer Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent sx={{ p: 3 }}>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            ⏱️ Conference Countdown Timer
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                                            Konfigurasi waktu hitung mundur dan label teks yang ditampilkan pada landing page.
                                        </Typography>
                                        <Stack spacing={2} sx={{ mb: 2 }}>
                                            <TextField
                                                fullWidth
                                                type="datetime-local"
                                                label="Target Date & Time (Tanggal Konferensi)"
                                                value={countdownDate}
                                                onChange={(e) => setCountdownDate(e.target.value)}
                                                InputLabelProps={{ shrink: true }}
                                                sx={inputSx}
                                            />
                                            <TextField
                                                fullWidth
                                                label="Countdown Badge Title"
                                                value={countdownLabel}
                                                placeholder="ROAD TO 55ᵀᴴ PIT IAGI-GEOSEA XIX 2026"
                                                onChange={(e) => setCountdownLabel(e.target.value)}
                                                sx={inputSx}
                                            />
                                            <TextField
                                                fullWidth
                                                label="Countdown Date Text (Badge Tanggal)"
                                                value={countdownDateText}
                                                placeholder="3 - 5 November 2026"
                                                onChange={(e) => setCountdownDateText(e.target.value)}
                                                sx={inputSx}
                                            />
                                            <TextField
                                                fullWidth
                                                label="Subteks Penjelasan (Opsional)"
                                                value={countdownSublabel}
                                                placeholder="Kosongkan jika tidak perlu keterangan tambahan"
                                                onChange={(e) => setCountdownSublabel(e.target.value)}
                                                sx={inputSx}
                                            />
                                        </Stack>
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                            <Button variant="contained" onClick={saveCountdown} disabled={savingCountdown} sx={tealBtnSx}>
                                                {savingCountdown ? 'Saving...' : 'Save Countdown'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Hero Background Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Hero Background
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                            Upload a video (.mp4, .webm) or image (.jpg, .png, .gif) for the hero section background. Max size: 50MB.
                                        </Typography>

                                        {/* Current Background Preview */}
                                        {heroBackground?.url && (
                                            <Box sx={{ mb: 3, borderRadius: 2, overflow: 'hidden', maxHeight: 200 }}>
                                                {heroBackground.type === 'video' ? (
                                                    <video
                                                        src={heroBackground.url}
                                                        autoPlay
                                                        muted
                                                        loop
                                                        playsInline
                                                        style={{ width: '100%', height: 200, objectFit: 'cover' }}
                                                    />
                                                ) : (
                                                    <img
                                                        src={heroBackground.url}
                                                        alt="Hero Background"
                                                        style={{ width: '100%', height: 200, objectFit: 'cover' }}
                                                    />
                                                )}
                                            </Box>
                                        )}

                                        <Stack direction="row" spacing={2} alignItems="center">
                                            <input
                                                ref={heroInputRef}
                                                type="file"
                                                accept="video/mp4,video/webm,image/jpeg,image/png,image/gif"
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        handleHeroBackgroundUpload(e.target.files[0]);
                                                    }
                                                }}
                                                style={{ display: 'none' }}
                                                id="hero-background-input"
                                            />
                                            <label htmlFor="hero-background-input">
                                                <Button
                                                    variant="contained"
                                                    component="span"
                                                    disabled={uploadingHero}
                                                    startIcon={<UploadFileIcon />}
                                                    sx={{
                                                        backgroundColor: '#1abc9c',
                                                        '&:hover': { backgroundColor: '#16a085' },
                                                    }}
                                                >
                                                    {uploadingHero ? 'Uploading...' : 'Upload New Background'}
                                                </Button>
                                            </label>
                                            {heroBackground?.filename && (
                                                <Typography variant="body2" color="text.secondary">
                                                    Current: {heroBackground.filename}
                                                </Typography>
                                            )}
                                        </Stack>
                                    </CardContent>
                                </Card>

                                {/* Hero Text Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Hero Text Settings
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                            Customize the main title, subtitle, and conference theme text displayed on the hero section.
                                        </Typography>

                                        <Stack spacing={2}>
                                            <TextField
                                                fullWidth
                                                label="Title Line 1 (e.g., PIT IAGI)"
                                                value={heroText.title_line1}
                                                onChange={(e) => setHeroText({ ...heroText, title_line1: e.target.value })}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: '#1abc9c',
                                                        },
                                                    },
                                                }}
                                            />
                                            <TextField
                                                fullWidth
                                                label="Title Line 2 (e.g., GEOSEA XIX 2026)"
                                                value={heroText.title_line2}
                                                onChange={(e) => setHeroText({ ...heroText, title_line2: e.target.value })}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: '#1abc9c',
                                                        },
                                                    },
                                                }}
                                            />
                                            <TextField
                                                fullWidth
                                                label="Theme Label (e.g., CONFERENCE THEME)"
                                                value={heroText.theme_label}
                                                onChange={(e) => setHeroText({ ...heroText, theme_label: e.target.value })}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: '#1abc9c',
                                                        },
                                                    },
                                                }}
                                            />
                                            <TextField
                                                fullWidth
                                                label="Conference Theme Text"
                                                value={heroText.theme_text}
                                                onChange={(e) => setHeroText({ ...heroText, theme_text: e.target.value })}
                                                multiline
                                                rows={2}
                                                sx={{
                                                    '& .MuiOutlinedInput-root': {
                                                        '&.Mui-focused fieldset': {
                                                            borderColor: '#1abc9c',
                                                        },
                                                    },
                                                }}
                                            />
                                        </Stack>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                                            <Button
                                                variant="contained"
                                                onClick={saveHeroText}
                                                disabled={savingHeroText}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                {savingHeroText ? 'Saving...' : 'Save Hero Text'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Hero Logo Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Hero Logo
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                            Upload the center logo displayed on the hero section. Recommended: transparent PNG or SVG. Max size: 5MB.
                                        </Typography>

                                        {/* Current Logo Preview */}
                                        {heroLogo?.url && (
                                            <Box sx={{ mb: 3, display: 'flex', justifyContent: 'center' }}>
                                                <Box
                                                    sx={{
                                                        width: 120,
                                                        height: 120,
                                                        borderRadius: '50%',
                                                        bgcolor: 'white',
                                                        p: 2,
                                                        boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                    }}
                                                >
                                                    <img
                                                        src={heroLogo.url}
                                                        alt="Hero Logo"
                                                        style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
                                                    />
                                                </Box>
                                            </Box>
                                        )}

                                        <Stack direction="row" spacing={2} alignItems="center" justifyContent="center">
                                            <input
                                                ref={logoInputRef}
                                                type="file"
                                                accept="image/jpeg,image/png,image/gif,image/svg+xml"
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        handleHeroLogoUpload(e.target.files[0]);
                                                    }
                                                }}
                                                style={{ display: 'none' }}
                                                id="hero-logo-input"
                                            />
                                            <label htmlFor="hero-logo-input">
                                                <Button
                                                    variant="contained"
                                                    component="span"
                                                    disabled={uploadingLogo}
                                                    startIcon={<UploadFileIcon />}
                                                    sx={{
                                                        backgroundColor: '#1abc9c',
                                                        '&:hover': { backgroundColor: '#16a085' },
                                                    }}
                                                >
                                                    {uploadingLogo ? 'Uploading...' : 'Upload New Logo'}
                                                </Button>
                                            </label>
                                            {heroLogo?.filename && (
                                                <Typography variant="body2" color="text.secondary">
                                                    Current: {heroLogo.filename}
                                                </Typography>
                                            )}
                                        </Stack>
                                    </CardContent>
                                </Card>

                                {/* Secondary Hero Logos Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Secondary Hero Logos
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                            Upload smaller secondary logos displayed below the main logo. You can add multiple logos.
                                        </Typography>

                                        {/* Logos Grid */}
                                        {heroLogosSecondary.length > 0 && (
                                            <Box sx={{ mb: 3, display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'center' }}>
                                                {heroLogosSecondary.map((logo, index) => (
                                                    <Box
                                                        key={index}
                                                        sx={{
                                                            position: 'relative',
                                                            display: 'flex',
                                                            flexDirection: 'column',
                                                            alignItems: 'center',
                                                        }}
                                                    >
                                                        <Box
                                                            sx={{
                                                                width: 80,
                                                                height: 80,
                                                                borderRadius: '50%',
                                                                bgcolor: 'white',
                                                                boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
                                                                overflow: 'hidden',
                                                                position: 'relative',
                                                            }}
                                                        >
                                                            <img
                                                                src={logo.url}
                                                                alt={`Secondary Logo ${index + 1}`}
                                                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                                            />
                                                        </Box>
                                                        <Button
                                                            size="small"
                                                            color="error"
                                                            onClick={() => handleDeleteLogoSecondary(index)}
                                                            disabled={deletingLogoIndex === index}
                                                            sx={{ mt: 1, fontSize: '0.7rem' }}
                                                        >
                                                            {deletingLogoIndex === index ? 'Deleting...' : 'Delete'}
                                                        </Button>
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}

                                        {heroLogosSecondary.length === 0 && (
                                            <Typography variant="body2" color="text.secondary" sx={{ mb: 2, textAlign: 'center' }}>
                                                No secondary logos uploaded yet.
                                            </Typography>
                                        )}

                                        <Stack direction="row" spacing={2} alignItems="center" justifyContent="center">
                                            <input
                                                ref={logoSecondaryInputRef}
                                                type="file"
                                                accept="image/jpeg,image/png,image/gif,image/svg+xml"
                                                onChange={(e) => {
                                                    if (e.target.files && e.target.files[0]) {
                                                        handleHeroLogoSecondaryUpload(e.target.files[0]);
                                                    }
                                                }}
                                                style={{ display: 'none' }}
                                                id="hero-logo-secondary-input"
                                            />
                                            <label htmlFor="hero-logo-secondary-input">
                                                <Button
                                                    variant="contained"
                                                    component="span"
                                                    disabled={uploadingLogoSecondary}
                                                    startIcon={<UploadFileIcon />}
                                                    sx={{
                                                        backgroundColor: '#1abc9c',
                                                        '&:hover': { backgroundColor: '#16a085' },
                                                    }}
                                                >
                                                    {uploadingLogoSecondary ? 'Uploading...' : 'Add Secondary Logo'}
                                                </Button>
                                            </label>
                                        </Stack>
                                    </CardContent>
                                </Card>

                                {/* Contact Information Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Contact Information
                                        </Typography>
                                        <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                                            Manage contact details displayed on the landing page (Phone, Email, Location with map)
                                        </Typography>

                                        <Stack spacing={2}>
                                            <TextField
                                                fullWidth
                                                label="Phone Number"
                                                value={contactInfo.phone || ''}
                                                onChange={(e) => setContactInfo({ ...contactInfo, phone: e.target.value })}
                                                placeholder="e.g., 0857/1593522"
                                            />

                                            <TextField
                                                fullWidth
                                                label="Email Address"
                                                type="email"
                                                value={contactInfo.email || ''}
                                                onChange={(e) => setContactInfo({ ...contactInfo, email: e.target.value })}
                                                placeholder="e.g., wahyuwutomo31@gmail.com"
                                            />

                                            <TextField
                                                fullWidth
                                                label="Telegram Username"
                                                value={contactInfo.telegram || ''}
                                                onChange={(e) => setContactInfo({ ...contactInfo, telegram: e.target.value })}
                                                placeholder="e.g., @iagi_geosea2026"
                                            />

                                            <TextField
                                                fullWidth
                                                multiline
                                                rows={3}
                                                label="Location Address"
                                                value={contactInfo.location || ''}
                                                onChange={(e) => setContactInfo({ ...contactInfo, location: e.target.value })}
                                                placeholder="e.g., UPN Veteran Yogyakarta, Jl. SWK 104 (Lingkar Utara), Yogyakarta 55283"
                                            />

                                            <TextField
                                                fullWidth
                                                label="Google Maps Embed URL"
                                                value={contactInfo.maps_url || ''}
                                                onChange={(e) => setContactInfo({ ...contactInfo, maps_url: e.target.value })}
                                                placeholder="Enter Google Maps embed URL or coordinates"
                                                helperText="Paste the embed URL from Google Maps (Share > Embed a map)"
                                            />

                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                                                <Button
                                                    variant="contained"
                                                    onClick={saveContactInfo}
                                                    disabled={savingContactInfo}
                                                    sx={{
                                                        backgroundColor: '#1abc9c',
                                                        '&:hover': { backgroundColor: '#16a085' },
                                                    }}
                                                >
                                                    {savingContactInfo ? 'Saving...' : 'Save Contact Info'}
                                                </Button>
                                            </Box>
                                        </Stack>
                                    </CardContent>
                                </Card>

                                {/* Follow Us - Social Media Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Follow Us
                                        </Typography>
                                        <Alert severity="info" sx={{ mb: 3 }}>
                                            Manage social media links displayed on the landing page footer
                                        </Alert>

                                        <Stack spacing={2}>
                                            <TextField
                                                fullWidth
                                                label="Instagram URL"
                                                value={socialMedia.instagram || ''}
                                                onChange={(e) => setSocialMedia({ ...socialMedia, instagram: e.target.value })}
                                                placeholder="https://www.instagram.com/your_account"
                                                InputProps={{
                                                    startAdornment: (
                                                        <Box sx={{ mr: 1, color: '#E4405F', display: 'flex' }}>
                                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                                                <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
                                                            </svg>
                                                        </Box>
                                                    ),
                                                }}
                                            />

                                            <TextField
                                                fullWidth
                                                label="Facebook URL"
                                                value={socialMedia.facebook || ''}
                                                onChange={(e) => setSocialMedia({ ...socialMedia, facebook: e.target.value })}
                                                placeholder="https://www.facebook.com/your_page"
                                                InputProps={{
                                                    startAdornment: (
                                                        <Box sx={{ mr: 1, color: '#1877F2', display: 'flex' }}>
                                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                                                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                                                            </svg>
                                                        </Box>
                                                    ),
                                                }}
                                            />

                                            <TextField
                                                fullWidth
                                                label="Twitter / X URL"
                                                value={socialMedia.twitter || ''}
                                                onChange={(e) => setSocialMedia({ ...socialMedia, twitter: e.target.value })}
                                                placeholder="https://twitter.com/your_handle"
                                                InputProps={{
                                                    startAdornment: (
                                                        <Box sx={{ mr: 1, color: '#000', display: 'flex' }}>
                                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                                                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                                            </svg>
                                                        </Box>
                                                    ),
                                                }}
                                            />


                                            <TextField
                                                fullWidth
                                                label="YouTube URL"
                                                value={socialMedia.youtube || ''}
                                                onChange={(e) => setSocialMedia({ ...socialMedia, youtube: e.target.value })}
                                                placeholder="https://www.youtube.com/@your_channel"
                                                InputProps={{
                                                    startAdornment: (
                                                        <Box sx={{ mr: 1, color: '#FF0000', display: 'flex' }}>
                                                            <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                                                                <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                                                            </svg>
                                                        </Box>
                                                    ),
                                                }}
                                            />

                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                                                <Button
                                                    variant="contained"
                                                    onClick={saveSocialMedia}
                                                    disabled={savingSocialMedia}
                                                    sx={{
                                                        backgroundColor: '#1abc9c',
                                                        '&:hover': { backgroundColor: '#16a085' },
                                                    }}
                                                >
                                                    {savingSocialMedia ? 'Saving...' : 'Save Social Media Links'}
                                                </Button>
                                            </Box>
                                        </Stack>
                                    </CardContent>
                                </Card>

                                {/* Keynote Speakers Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Alert severity="info" sx={{ mb: 2 }}>
                                            Manage keynote speakers for the conference. Upload photos and add speaker details.
                                        </Alert>

                                        {/* Add Speaker Button & Tip */}
                                        <Box sx={{ mb: 2, display: 'flex', flexWrap: 'wrap', gap: 2, justifyContent: 'space-between', alignItems: 'center' }}>
                                            <Alert severity="success" icon={<CloudUploadIcon />} sx={{ flex: 1, minWidth: 280, bgcolor: isDark ? 'rgba(26,188,156,0.1)' : '#e6fcf5', color: isDark ? '#2dd4bf' : '#0d9488', border: `1px solid ${isDark ? 'rgba(26,188,156,0.3)' : '#99f6e4'}` }}>
                                                <strong>Fitur Drag & Drop:</strong> Tarik & lepaskan file foto langsung ke kotak foto, atau geser kartu (icon grip) untuk mengatur urutan pembicara.
                                            </Alert>
                                            <Stack direction="row" spacing={1.5} flexWrap="wrap">
                                                <Button
                                                    variant="contained"
                                                    onClick={loadAllOfficialSpeakers}
                                                    sx={{
                                                        bgcolor: '#0d9488',
                                                        '&:hover': { bgcolor: '#0f766e' },
                                                        color: '#ffffff',
                                                        whiteSpace: 'nowrap',
                                                        fontWeight: 700,
                                                        height: 42,
                                                    }}
                                                >
                                                    ✨ Muat Semua Pembicara Day 1 & Day 2 (25 Tokoh)
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    onClick={loadOfficialDay1Speakers}
                                                    sx={{
                                                        borderColor: '#0d9488',
                                                        color: '#0d9488',
                                                        whiteSpace: 'nowrap',
                                                        fontWeight: 600,
                                                        height: 42,
                                                    }}
                                                >
                                                    Muat Day 1 (15)
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    onClick={loadOfficialDay2Speakers}
                                                    sx={{
                                                        borderColor: '#3b82f6',
                                                        color: '#2563eb',
                                                        whiteSpace: 'nowrap',
                                                        fontWeight: 600,
                                                        height: 42,
                                                    }}
                                                >
                                                    Muat Day 2 (10)
                                                </Button>
                                                <Button
                                                    variant="outlined"
                                                    startIcon={<AddIcon />}
                                                    onClick={addSpeaker}
                                                    sx={{ borderColor: '#1abc9c', color: '#1abc9c', whiteSpace: 'nowrap', fontWeight: 600, height: 42 }}
                                                >
                                                    Add Speaker
                                                </Button>
                                            </Stack>
                                        </Box>

                                        {/* Speakers Description */}
                                        <TextField
                                            fullWidth
                                            label="Speakers Section Description"
                                            value={speakersDescription}
                                            onChange={(e) => setSpeakersDescription(e.target.value)}
                                            multiline
                                            rows={2}
                                            placeholder="Description text shown below 'Keynote Speakers' heading"
                                            helperText="This text appears on the landing page under the Keynote Speakers title"
                                            sx={{ mb: 3 }}
                                        />

                                        {/* Filter Tabs for Day 1 / Day 2 / Semua */}
                                        <Box sx={{ mb: 2.5, p: 1.5, borderRadius: '12px', bgcolor: isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc', border: `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'}`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1.5 }}>
                                            <Stack direction="row" spacing={1} flexWrap="wrap">
                                                <Button
                                                    size="small"
                                                    variant={speakerFilterTab === 'ALL' ? 'contained' : 'outlined'}
                                                    onClick={() => setSpeakerFilterTab('ALL')}
                                                    sx={{
                                                        bgcolor: speakerFilterTab === 'ALL' ? '#0d9488' : 'transparent',
                                                        color: speakerFilterTab === 'ALL' ? '#ffffff' : (isDark ? '#cbd5e1' : '#475569'),
                                                        borderColor: isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
                                                        fontWeight: 700,
                                                        textTransform: 'none',
                                                        borderRadius: '8px',
                                                        height: 36,
                                                    }}
                                                >
                                                    Semua ({speakers.length})
                                                </Button>
                                                <Button
                                                    size="small"
                                                    variant={speakerFilterTab === 'Day 1' ? 'contained' : 'outlined'}
                                                    onClick={() => setSpeakerFilterTab('Day 1')}
                                                    sx={{
                                                        bgcolor: speakerFilterTab === 'Day 1' ? '#0d9488' : 'transparent',
                                                        color: speakerFilterTab === 'Day 1' ? '#ffffff' : (isDark ? '#cbd5e1' : '#475569'),
                                                        borderColor: isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
                                                        fontWeight: 700,
                                                        textTransform: 'none',
                                                        borderRadius: '8px',
                                                        height: 36,
                                                    }}
                                                >
                                                    📅 Day 1 — 3 Nov ({speakers.filter(s => (s.day || 'Day 1') === 'Day 1').length})
                                                </Button>
                                                <Button
                                                    size="small"
                                                    variant={speakerFilterTab === 'Day 2' ? 'contained' : 'outlined'}
                                                    onClick={() => setSpeakerFilterTab('Day 2')}
                                                    sx={{
                                                        bgcolor: speakerFilterTab === 'Day 2' ? '#2563eb' : 'transparent',
                                                        color: speakerFilterTab === 'Day 2' ? '#ffffff' : (isDark ? '#cbd5e1' : '#475569'),
                                                        borderColor: isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1',
                                                        fontWeight: 700,
                                                        textTransform: 'none',
                                                        borderRadius: '8px',
                                                        height: 36,
                                                    }}
                                                >
                                                    📅 Day 2 — 4 Nov ({speakers.filter(s => s.day === 'Day 2').length})
                                                </Button>
                                            </Stack>
                                            <Typography variant="caption" sx={{ color: isDark ? '#94a3b8' : '#64748b', fontWeight: 500 }}>
                                                💡 Day 1 & Day 2 tersimpan bersamaan di database (tidak akan saling menghapus)
                                            </Typography>
                                        </Box>

                                        <Grid container spacing={2}>
                                            {speakers
                                                .map((speaker, realIndex) => ({ ...speaker, realIndex }))
                                                .filter(speaker => {
                                                    if (speakerFilterTab === 'Day 1') return (speaker.day || 'Day 1') === 'Day 1';
                                                    if (speakerFilterTab === 'Day 2') return speaker.day === 'Day 2';
                                                    return true;
                                                })
                                                .map((speaker) => {
                                                    const index = speaker.realIndex;
                                                    return (
                                                        <Grid item xs={12} sm={6} md={3} key={index}>
                                                    <Card
                                                        draggable
                                                        onDragStart={(e) => {
                                                            if (['INPUT', 'TEXTAREA'].includes(e.target.tagName)) {
                                                                e.preventDefault();
                                                                return;
                                                            }
                                                            e.dataTransfer.setData('text/plain', String(index));
                                                            e.dataTransfer.effectAllowed = 'move';
                                                            setDraggedSpeakerIndex(index);
                                                        }}
                                                        onDragOver={(e) => {
                                                            e.preventDefault();
                                                            e.dataTransfer.dropEffect = 'move';
                                                            if (dragOverSpeakerSlot !== index) {
                                                                setDragOverSpeakerSlot(index);
                                                            }
                                                        }}
                                                        onDragLeave={() => {
                                                            if (dragOverSpeakerSlot === index) {
                                                                setDragOverSpeakerSlot(null);
                                                            }
                                                        }}
                                                        onDrop={(e) => {
                                                            const fromIdxStr = e.dataTransfer.getData('text/plain');
                                                            const fromIdx = fromIdxStr !== '' ? parseInt(fromIdxStr, 10) : draggedSpeakerIndex;
                                                            if (!isNaN(fromIdx) && fromIdx !== null && fromIdx !== index && fromIdx < speakers.length) {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                const updated = [...speakers];
                                                                const [movedItem] = updated.splice(fromIdx, 1);
                                                                updated.splice(index, 0, movedItem);
                                                                setSpeakers(updated);
                                                            }
                                                            setDraggedSpeakerIndex(null);
                                                            setDragOverSpeakerSlot(null);
                                                        }}
                                                        onDragEnd={() => {
                                                            setDraggedSpeakerIndex(null);
                                                            setDragOverSpeakerSlot(null);
                                                        }}
                                                        sx={{
                                                            p: 2,
                                                            height: '100%',
                                                            position: 'relative',
                                                            borderRadius: '14px',
                                                            border: dragOverSpeakerSlot === index
                                                                ? '2px dashed #1abc9c'
                                                                : `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'}`,
                                                            bgcolor: dragOverSpeakerSlot === index
                                                                ? (isDark ? 'rgba(26,188,156,0.08)' : '#f0fdf9')
                                                                : (isDark ? 'rgba(255,255,255,0.02)' : '#ffffff'),
                                                            opacity: draggedSpeakerIndex === index ? 0.4 : 1,
                                                            transition: 'all 0.2s ease',
                                                            boxShadow: dragOverSpeakerSlot === index
                                                                ? '0 8px 24px rgba(26,188,156,0.25)'
                                                                : (isDark ? '0 4px 12px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.04)'),
                                                        }}
                                                    >
                                                        {/* Card Header with Drag Handle & Delete */}
                                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                                                            <Tooltip title="Tahan & geser untuk mengubah urutan pembicara">
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, cursor: 'grab', userSelect: 'none', overflow: 'hidden' }}>
                                                                    <DragIndicatorIcon sx={{ color: '#1abc9c', fontSize: '1.25rem' }} />
                                                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isDark ? '#fff' : '#1e293b', whiteSpace: 'nowrap' }}>
                                                                        #{index + 1}
                                                                    </Typography>
                                                                    <Chip
                                                                        label={speaker.day || 'Day 1'}
                                                                        size="small"
                                                                        sx={{
                                                                            height: 20,
                                                                            fontSize: '0.65rem',
                                                                            fontWeight: 700,
                                                                            bgcolor: (speaker.day === 'Day 2') ? (isDark ? 'rgba(59,130,246,0.2)' : '#dbeafe') : (isDark ? 'rgba(26,188,156,0.15)' : '#e6fcf5'),
                                                                            color: (speaker.day === 'Day 2') ? (isDark ? '#60a5fa' : '#2563eb') : (isDark ? '#2dd4bf' : '#0d9488'),
                                                                        }}
                                                                    />
                                                                    {speaker.session && (
                                                                        <Chip
                                                                            label={speaker.session}
                                                                            size="small"
                                                                            sx={{
                                                                                height: 20,
                                                                                fontSize: '0.65rem',
                                                                                fontWeight: 700,
                                                                                bgcolor: isDark ? 'rgba(255,255,255,0.08)' : '#f1f5f9',
                                                                                color: isDark ? '#cbd5e1' : '#475569',
                                                                                maxWidth: 110,
                                                                            }}
                                                                        />
                                                                    )}
                                                                </Box>
                                                            </Tooltip>
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() => removeSpeaker(index)}
                                                                sx={{ p: 0.5, bgcolor: isDark ? 'rgba(239,68,68,0.1)' : '#fee2e2', '&:hover': { bgcolor: '#fca5a5' } }}
                                                                title="Hapus Pembicara"
                                                            >
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
                                                        </Box>

                                                        {/* Drag & Drop Photo Area */}
                                                        <Box
                                                            onDragOver={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSpeakerDragOverFileIndex(index);
                                                            }}
                                                            onDragEnter={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSpeakerDragOverFileIndex(index);
                                                            }}
                                                            onDragLeave={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSpeakerDragOverFileIndex(null);
                                                            }}
                                                            onDrop={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSpeakerDragOverFileIndex(null);
                                                                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                                                    handleSpeakerPhotoUpload(index, e.dataTransfer.files[0]);
                                                                }
                                                            }}
                                                            onClick={() => {
                                                                const fileInput = document.getElementById(`speaker-file-${index}`);
                                                                if (fileInput) fileInput.click();
                                                            }}
                                                            sx={{
                                                                width: '100%',
                                                                height: 200,
                                                                backgroundColor: speakerDragOverFileIndex === index
                                                                    ? (isDark ? 'rgba(26,188,156,0.2)' : '#e6fcf5')
                                                                    : (isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc'),
                                                                borderRadius: '10px',
                                                                border: speakerDragOverFileIndex === index
                                                                    ? '2px dashed #1abc9c'
                                                                    : `2px dashed ${speaker.photo ? 'transparent' : (isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1')}`,
                                                                mb: 1.5,
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                cursor: 'pointer',
                                                                position: 'relative',
                                                                overflow: 'hidden',
                                                                transition: 'all 0.2s ease',
                                                                backgroundImage: speaker.photo ? `url(${speaker.photo})` : 'none',
                                                                backgroundSize: 'cover',
                                                                backgroundPosition: 'center',
                                                                '&:hover': {
                                                                    borderColor: '#1abc9c',
                                                                    backgroundColor: isDark ? 'rgba(26,188,156,0.08)' : '#f0fdf9',
                                                                    '& .speaker-photo-hover': { opacity: 1 },
                                                                }
                                                            }}
                                                        >
                                                            {speaker.photo ? (
                                                                <Box
                                                                    className="speaker-photo-hover"
                                                                    sx={{
                                                                        position: 'absolute',
                                                                        inset: 0,
                                                                        bgcolor: 'rgba(0, 0, 0, 0.65)',
                                                                        color: '#fff',
                                                                        display: 'flex',
                                                                        flexDirection: 'column',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        opacity: speakerDragOverFileIndex === index ? 1 : 0,
                                                                        transition: 'opacity 0.2s ease',
                                                                        p: 1.5,
                                                                        textAlign: 'center',
                                                                    }}
                                                                >
                                                                    <CloudUploadIcon sx={{ fontSize: 34, color: '#1abc9c', mb: 0.5 }} />
                                                                    <Typography variant="caption" sx={{ fontWeight: 700, color: '#fff' }}>
                                                                        {speakerDragOverFileIndex === index ? 'Lepaskan foto sekarang!' : 'Drag & drop foto baru atau klik untuk mengganti'}
                                                                    </Typography>
                                                                </Box>
                                                            ) : (
                                                                <Box sx={{ p: 2, textAlign: 'center', pointerEvents: 'none' }}>
                                                                    <CloudUploadIcon sx={{ fontSize: 40, color: speakerDragOverFileIndex === index ? '#1abc9c' : '#94a3b8', mb: 1, transition: 'all 0.2s' }} />
                                                                    <Typography variant="body2" sx={{ fontWeight: 700, color: speakerDragOverFileIndex === index ? '#1abc9c' : (isDark ? '#e2e8f0' : '#334155'), mb: 0.5 }}>
                                                                        {speakerDragOverFileIndex === index ? 'Lepaskan Foto Di Sini!' : 'Drag & Drop Foto di Sini'}
                                                                    </Typography>
                                                                    <Typography variant="caption" sx={{ color: isDark ? '#94a3b8' : '#64748b', display: 'block', fontSize: '0.72rem' }}>
                                                                        atau klik untuk memilih file
                                                                    </Typography>
                                                                </Box>
                                                            )}
                                                            <input
                                                                id={`speaker-file-${index}`}
                                                                type="file"
                                                                hidden
                                                                accept="image/*"
                                                                onChange={(e) => {
                                                                    if (e.target.files && e.target.files[0]) {
                                                                        handleSpeakerPhotoUpload(index, e.target.files[0]);
                                                                    }
                                                                }}
                                                            />
                                                        </Box>

                                                        {/* Fallback Upload / Change Button */}
                                                        <Button
                                                            fullWidth
                                                            size="small"
                                                            variant="outlined"
                                                            component="label"
                                                            startIcon={<UploadFileIcon />}
                                                            disabled={uploading}
                                                            sx={{ mb: 2, borderColor: '#1abc9c', color: '#1abc9c', textTransform: 'none', fontWeight: 600, fontSize: '0.78rem' }}
                                                        >
                                                            {speaker.photo ? 'Ganti Foto' : 'Pilih Foto'}
                                                            <input
                                                                type="file"
                                                                hidden
                                                                accept="image/*"
                                                                onChange={(e) => {
                                                                    if (e.target.files && e.target.files[0]) {
                                                                        handleSpeakerPhotoUpload(index, e.target.files[0]);
                                                                    }
                                                                }}
                                                            />
                                                        </Button>

                                                        {/* Hari / Day */}
                                                        <TextField
                                                            select
                                                            fullWidth
                                                            size="small"
                                                            label="Hari (Day)"
                                                            value={speaker.day || 'Day 1'}
                                                            onChange={(e) => updateSpeaker(index, 'day', e.target.value)}
                                                            sx={{ mb: 1.2 }}
                                                        >
                                                            <MenuItem value="Day 1">📅 Day 1 (3 Nov 2026)</MenuItem>
                                                            <MenuItem value="Day 2">📅 Day 2 (4 Nov 2026)</MenuItem>
                                                        </TextField>

                                                        {/* Sesi / Forum */}
                                                        <TextField
                                                            select
                                                            fullWidth
                                                            size="small"
                                                            label="Sesi / Forum"
                                                            value={speaker.session || 'Special Keynote Speech'}
                                                            onChange={(e) => updateSpeaker(index, 'session', e.target.value)}
                                                            sx={{ mb: 1.2 }}
                                                        >
                                                            <MenuItem value="Special Keynote Speech">Special Keynote Speech</MenuItem>
                                                            <MenuItem value="CEO Forum">CEO Forum</MenuItem>
                                                            <MenuItem value="Special Session">Special Session</MenuItem>
                                                            <MenuItem value="Panel Discussion 1">Panel Discussion 1</MenuItem>
                                                            <MenuItem value="Panel Discussion 2">Panel Discussion 2</MenuItem>
                                                            <MenuItem value="Panel Discussion 3">Panel Discussion 3</MenuItem>
                                                        </TextField>

                                                        {/* Peran / Role */}
                                                        <TextField
                                                            select
                                                            fullWidth
                                                            size="small"
                                                            label="Peran (Role)"
                                                            value={speaker.role || 'Speaker / Panelist'}
                                                            onChange={(e) => updateSpeaker(index, 'role', e.target.value)}
                                                            sx={{ mb: 1.2 }}
                                                        >
                                                            <MenuItem value="Special Keynote">Special Keynote</MenuItem>
                                                            <MenuItem value="Keynote Speaker">Keynote Speaker</MenuItem>
                                                            <MenuItem value="Moderator">Moderator</MenuItem>
                                                            <MenuItem value="Speaker / Panelist">Speaker / Panelist</MenuItem>
                                                        </TextField>

                                                        {/* Name */}
                                                        <TextField
                                                            fullWidth
                                                            size="small"
                                                            label="Name"
                                                            value={speaker.name}
                                                            onChange={(e) => updateSpeaker(index, 'name', e.target.value)}
                                                            sx={{ mb: 1 }}
                                                        />

                                                        {/* Title */}
                                                        <TextField
                                                            fullWidth
                                                            size="small"
                                                            label="Title/Affiliation"
                                                            value={speaker.title}
                                                            onChange={(e) => updateSpeaker(index, 'title', e.target.value)}
                                                            sx={{ mb: 1 }}
                                                        />

                                                        {/* Institution */}
                                                        <TextField
                                                            fullWidth
                                                            size="small"
                                                            label="Institution (Optional)"
                                                            value={speaker.institution || ''}
                                                            onChange={(e) => updateSpeaker(index, 'institution', e.target.value)}
                                                            placeholder="e.g., Asian Geological Institute"
                                                        />
                                                    </Card>
                                                </Grid>
                                            );
                                        })}
                                        </Grid>

                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                            <Button
                                                variant="contained"
                                                onClick={saveSpeakers}
                                                disabled={savingSpeakers}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                {savingSpeakers ? 'Saving...' : 'Save Speakers'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Sponsors Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                            <Typography variant="h6" sx={{ color: '#1abc9c' }}>
                                                SUPPORTED
                                            </Typography>
                                            <Button
                                                variant="contained"
                                                startIcon={<AddIcon />}
                                                onClick={addSponsor}
                                                sx={{ backgroundColor: '#1abc9c' }}
                                            >
                                                Add Supported
                                            </Button>
                                        </Box>

                                        {/* Sponsors Description */}
                                        <TextField
                                            fullWidth
                                            label="Supported Section Description"
                                            value={sponsorsDescription}
                                            onChange={(e) => setSponsorsDescription(e.target.value)}
                                            multiline
                                            rows={2}
                                            placeholder="Description text shown below 'Partners & Sponsors' heading"
                                            helperText="This text appears on the landing page under the SUPPORTED BY : title"
                                            sx={{ mb: 3 }}
                                        />

                                        <Grid container spacing={2}>
                                            {sponsors.map((sponsor, index) => (
                                                <Grid item xs={12} sm={6} md={4} key={index}>
                                                    <Card
                                                        draggable
                                                        onDragStart={(e) => {
                                                            if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
                                                                e.preventDefault();
                                                                return;
                                                            }
                                                            e.dataTransfer.setData('text/plain', String(index));
                                                            e.dataTransfer.effectAllowed = 'move';
                                                            setDraggedSponsorIndex(index);
                                                        }}
                                                        onDragOver={(e) => {
                                                            e.preventDefault();
                                                            e.dataTransfer.dropEffect = 'move';
                                                            if (dragOverSponsorSlot !== index) {
                                                                setDragOverSponsorSlot(index);
                                                            }
                                                        }}
                                                        onDragLeave={() => {
                                                            if (dragOverSponsorSlot === index) {
                                                                setDragOverSponsorSlot(null);
                                                            }
                                                        }}
                                                        onDrop={(e) => {
                                                            const fromIdxStr = e.dataTransfer.getData('text/plain');
                                                            const fromIdx = fromIdxStr !== '' ? parseInt(fromIdxStr, 10) : draggedSponsorIndex;
                                                            if (!isNaN(fromIdx) && fromIdx !== null && fromIdx !== index && fromIdx < sponsors.length) {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                const updated = [...sponsors];
                                                                const [movedItem] = updated.splice(fromIdx, 1);
                                                                updated.splice(index, 0, movedItem);
                                                                setSponsors(updated);
                                                            }
                                                            setDraggedSponsorIndex(null);
                                                            setDragOverSponsorSlot(null);
                                                        }}
                                                        onDragEnd={() => {
                                                            setDraggedSponsorIndex(null);
                                                            setDragOverSponsorSlot(null);
                                                        }}
                                                        sx={{
                                                            p: 2,
                                                            position: 'relative',
                                                            borderRadius: '12px',
                                                            border: dragOverSponsorSlot === index
                                                                ? '2px dashed #1abc9c'
                                                                : `1px solid ${isDark ? 'rgba(255,255,255,0.08)' : '#e2e8f0'}`,
                                                            bgcolor: dragOverSponsorSlot === index
                                                                ? (isDark ? 'rgba(26,188,156,0.08)' : '#f0fdf9')
                                                                : (isDark ? 'rgba(255,255,255,0.02)' : '#ffffff'),
                                                            opacity: draggedSponsorIndex === index ? 0.4 : 1,
                                                            transition: 'all 0.2s ease',
                                                            boxShadow: dragOverSponsorSlot === index
                                                                ? '0 8px 24px rgba(26,188,156,0.25)'
                                                                : (isDark ? '0 4px 12px rgba(0,0,0,0.3)' : '0 2px 8px rgba(0,0,0,0.04)'),
                                                        }}
                                                    >
                                                        {/* Card Header with Drag Handle & Delete */}
                                                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
                                                            <Tooltip title="Tahan & geser untuk mengubah urutan sponsor">
                                                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8, cursor: 'grab', userSelect: 'none' }}>
                                                                    <DragIndicatorIcon sx={{ color: '#1abc9c', fontSize: '1.25rem' }} />
                                                                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: isDark ? '#fff' : '#1e293b' }}>
                                                                        #{index + 1}
                                                                    </Typography>
                                                                    <Chip
                                                                        label={sponsor.category || 'Other'}
                                                                        size="small"
                                                                        sx={{
                                                                            height: 20,
                                                                            fontSize: '0.65rem',
                                                                            fontWeight: 700,
                                                                            bgcolor: isDark ? 'rgba(26,188,156,0.15)' : '#e6fcf5',
                                                                            color: isDark ? '#2dd4bf' : '#0d9488',
                                                                        }}
                                                                    />
                                                                </Box>
                                                            </Tooltip>
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() => removeSponsor(index)}
                                                                sx={{ p: 0.5, bgcolor: isDark ? 'rgba(239,68,68,0.1)' : '#fee2e2', '&:hover': { bgcolor: '#fca5a5' } }}
                                                                title="Hapus Sponsor"
                                                            >
                                                                <DeleteIcon fontSize="small" />
                                                            </IconButton>
                                                        </Box>

                                                        {/* Drag & Drop Logo Preview Area */}
                                                        <Box
                                                            onDragOver={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSponsorDragOverFileIndex(index);
                                                            }}
                                                            onDragEnter={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSponsorDragOverFileIndex(index);
                                                            }}
                                                            onDragLeave={() => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSponsorDragOverFileIndex(null);
                                                            }}
                                                            onDrop={(e) => {
                                                                e.preventDefault();
                                                                e.stopPropagation();
                                                                setSponsorDragOverFileIndex(null);
                                                                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                                                    handleSponsorLogoUpload(index, e.dataTransfer.files[0]);
                                                                }
                                                            }}
                                                            onClick={() => {
                                                                const fileInput = document.getElementById(`sponsor-file-${index}`);
                                                                if (fileInput) fileInput.click();
                                                            }}
                                                            sx={{
                                                                width: '100%',
                                                                height: 150,
                                                                backgroundColor: sponsorDragOverFileIndex === index
                                                                    ? (isDark ? 'rgba(26,188,156,0.2)' : '#e6fcf5')
                                                                    : (isDark ? 'rgba(255,255,255,0.03)' : '#f8fafc'),
                                                                borderRadius: '10px',
                                                                border: sponsorDragOverFileIndex === index
                                                                    ? '2px dashed #1abc9c'
                                                                    : `2px dashed ${sponsor.logo ? 'transparent' : (isDark ? 'rgba(255,255,255,0.15)' : '#cbd5e1')}`,
                                                                mb: 2,
                                                                display: 'flex',
                                                                flexDirection: 'column',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                cursor: 'pointer',
                                                                position: 'relative',
                                                                overflow: 'hidden',
                                                                transition: 'all 0.2s ease',
                                                                backgroundImage: sponsor.logo ? `url(${sponsor.logo})` : 'none',
                                                                backgroundSize: 'contain',
                                                                backgroundPosition: 'center',
                                                                backgroundRepeat: 'no-repeat',
                                                                '&:hover': {
                                                                    borderColor: '#1abc9c',
                                                                    backgroundColor: isDark ? 'rgba(26,188,156,0.08)' : '#f0fdf9',
                                                                    '& .sponsor-logo-hover': { opacity: 1 },
                                                                },
                                                            }}
                                                        >
                                                            {!sponsor.logo && (
                                                                <Box sx={{ textAlign: 'center', p: 1, pointerEvents: 'none' }}>
                                                                    <CloudUploadIcon sx={{ fontSize: '2rem', color: sponsorDragOverFileIndex === index ? '#1abc9c' : '#94a3b8', mb: 0.5 }} />
                                                                    <Typography variant="caption" sx={{ display: 'block', color: c.textMuted, fontWeight: 600 }}>
                                                                        {sponsorDragOverFileIndex === index ? 'Drop logo di sini' : 'Drag & drop logo atau klik'}
                                                                    </Typography>
                                                                </Box>
                                                            )}
                                                            {sponsor.logo && (
                                                                <Box
                                                                    className="sponsor-logo-hover"
                                                                    sx={{
                                                                        position: 'absolute',
                                                                        inset: 0,
                                                                        bgcolor: 'rgba(0,0,0,0.55)',
                                                                        display: 'flex',
                                                                        flexDirection: 'column',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        opacity: 0,
                                                                        transition: 'opacity 0.2s ease',
                                                                        color: '#fff',
                                                                        gap: 0.5,
                                                                    }}
                                                                >
                                                                    <CloudUploadIcon sx={{ fontSize: '1.75rem' }} />
                                                                    <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                                                        Ganti Logo
                                                                    </Typography>
                                                                </Box>
                                                            )}
                                                        </Box>

                                                        {/* Hidden File Input & Upload Button */}
                                                        <input
                                                            id={`sponsor-file-${index}`}
                                                            type="file"
                                                            hidden
                                                            accept="image/*"
                                                            onChange={(e) => {
                                                                if (e.target.files && e.target.files[0]) {
                                                                    handleSponsorLogoUpload(index, e.target.files[0]);
                                                                }
                                                            }}
                                                        />
                                                        <Button
                                                            fullWidth
                                                            variant="outlined"
                                                            startIcon={<UploadFileIcon />}
                                                            onClick={() => {
                                                                const fileInput = document.getElementById(`sponsor-file-${index}`);
                                                                if (fileInput) fileInput.click();
                                                            }}
                                                            disabled={uploading}
                                                            sx={{ mb: 2, borderRadius: '8px' }}
                                                        >
                                                            {sponsor.logo ? 'Change Logo' : 'Upload Logo'}
                                                        </Button>

                                                        {/* Company Name */}
                                                        <TextField
                                                            fullWidth
                                                            label="Company Name"
                                                            value={sponsor.name || ''}
                                                            onChange={(e) => updateSponsor(index, 'name', e.target.value)}
                                                            size="small"
                                                            sx={{ mb: 1.5 }}
                                                        />

                                                        {/* Sponsorship Item Category */}
                                                        <FormControl fullWidth size="small" sx={{ mb: 1.5 }}>
                                                            <InputLabel>Sponsorship Item</InputLabel>
                                                            <Select
                                                                value={sponsor.category || 'Other'}
                                                                label="Sponsorship Item"
                                                                onChange={(e) => updateSponsor(index, 'category', e.target.value)}
                                                            >
                                                                <MenuItem value="Main Event Diamond">Main Event Diamond</MenuItem>
                                                                <MenuItem value="Main Event Silver">Main Event Silver</MenuItem>
                                                                <MenuItem value="Main Event Bronze">Main Event Bronze</MenuItem>
                                                                <MenuItem value="IAGI President Election">IAGI President Election</MenuItem>
                                                                <MenuItem value="Ice Breaking Night">Ice Breaking Night</MenuItem>
                                                                <MenuItem value="Keynote/Plenary">Keynote/Plenary</MenuItem>
                                                                <MenuItem value="Technical Sessions">Technical Sessions</MenuItem>
                                                                <MenuItem value="Lanyard & Name Tag">Lanyard & Name Tag</MenuItem>
                                                                <MenuItem value="Exhibition">Exhibition</MenuItem>
                                                                <MenuItem value="Other">Other</MenuItem>
                                                            </Select>
                                                        </FormControl>

                                                        {/* Website URL */}
                                                        <TextField
                                                            fullWidth
                                                            label="Website URL"
                                                            value={sponsor.website || ''}
                                                            onChange={(e) => updateSponsor(index, 'website', e.target.value)}
                                                            size="small"
                                                            placeholder="https://..."
                                                        />
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>

                                        {/* Save Button */}
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                            <Button
                                                variant="contained"
                                                onClick={saveSponsors}
                                                disabled={savingSponsors}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                {savingSponsors ? 'Saving...' : 'Save Sponsors'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Pre Event Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                            <Typography variant="h6" sx={{ color: '#1abc9c' }}>
                                                Pre Event
                                            </Typography>
                                            <Button
                                                variant="contained"
                                                startIcon={<AddIcon />}
                                                onClick={addPartner}
                                                sx={{ backgroundColor: '#1abc9c' }}
                                            >
                                                Add Pre Event
                                            </Button>
                                        </Box>

                                        <Alert severity="info" sx={{ mb: 3 }}>
                                            Upload poster Pre Event beserta judul dan link URL (misal: Geo Energy Run, Gobar IAGI). Poster ini akan tampil di landing page pada section Pre Event.
                                        </Alert>

                                        <Grid container spacing={2}>
                                            {partners.map((partner, index) => (
                                                <Grid item xs={12} sm={6} md={4} key={index}>
                                                    <Card variant="outlined" sx={{ p: 2, position: 'relative' }}>
                                                        {/* Delete Button */}
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => removePartner(index)}
                                                            sx={{ position: 'absolute', top: 8, right: 8, zIndex: 1 }}
                                                        >
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>

                                                        {/* Poster Preview */}
                                                        <Box
                                                            sx={{
                                                                width: '100%',
                                                                height: 200,
                                                                backgroundColor: '#f5f5f5',
                                                                borderRadius: 1,
                                                                mb: 2,
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                overflow: 'hidden',
                                                                backgroundImage: partner.poster ? `url(${partner.poster})` : 'none',
                                                                backgroundSize: 'contain',
                                                                backgroundPosition: 'center',
                                                                backgroundRepeat: 'no-repeat',
                                                            }}
                                                        >
                                                            {!partner.poster && (
                                                                <Typography variant="caption" color="text.secondary">
                                                                    No Poster
                                                                </Typography>
                                                            )}
                                                        </Box>

                                                        {/* Upload Button */}
                                                        <Button
                                                            fullWidth
                                                            variant="outlined"
                                                            component="label"
                                                            startIcon={<UploadFileIcon />}
                                                            disabled={uploading}
                                                            sx={{ mb: 2 }}
                                                        >
                                                            Upload Poster
                                                            <input
                                                                type="file"
                                                                hidden
                                                                accept="image/*"
                                                                onChange={(e) => handlePartnerPosterUpload(index, e.target.files[0])}
                                                            />
                                                        </Button>

                                                        {/* Name Field */}
                                                        <TextField
                                                            fullWidth
                                                            label="Partner Name"
                                                            value={partner.name || ''}
                                                            onChange={(e) => updatePartner(index, 'name', e.target.value)}
                                                            sx={{ mb: 2 }}
                                                            size="small"
                                                        />

                                                        {/* URL Field */}
                                                        <TextField
                                                            fullWidth
                                                            label="Website URL"
                                                            value={partner.url || ''}
                                                            onChange={(e) => updatePartner(index, 'url', e.target.value)}
                                                            placeholder="https://example.com"
                                                            size="small"
                                                        />
                                                    </Card>
                                                </Grid>
                                            ))}
                                        </Grid>

                                        {/* Save Button */}
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                            <Button
                                                variant="contained"
                                                onClick={savePartners}
                                                disabled={savingPartners}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                {savingPartners ? 'Saving...' : 'Save Pre Event'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Resources Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Conference Resources
                                        </Typography>
                                        <Alert severity="info" sx={{ mb: 3 }}>
                                            Upload presentation templates and guidelines for conference submissions
                                        </Alert>

                                        {/* Section Header Text Settings */}
                                        <Typography variant="subtitle2" sx={{ mb: 2, color: '#6b7280', fontWeight: 600 }}>
                                            Section Header Text
                                        </Typography>
                                        <Grid container spacing={2} sx={{ mb: 3 }}>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    label="Section Label"
                                                    value={resourcesText.section_label}
                                                    onChange={(e) => setResourcesText({ ...resourcesText, section_label: e.target.value })}
                                                    fullWidth
                                                    size="small"
                                                    helperText="e.g. DOWNLOADS"
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    label="Title"
                                                    value={resourcesText.title}
                                                    onChange={(e) => setResourcesText({ ...resourcesText, title: e.target.value })}
                                                    fullWidth
                                                    size="small"
                                                    helperText="e.g. Seminar Resources"
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    label="Subtitle"
                                                    value={resourcesText.subtitle}
                                                    onChange={(e) => setResourcesText({ ...resourcesText, subtitle: e.target.value })}
                                                    fullWidth
                                                    size="small"
                                                    helperText="Full description"
                                                />
                                            </Grid>
                                        </Grid>
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 3 }}>
                                            <Button
                                                variant="outlined"
                                                size="small"
                                                onClick={saveResourcesText}
                                                disabled={savingResourcesText}
                                                sx={{ borderColor: '#1abc9c', color: '#1abc9c' }}
                                            >
                                                {savingResourcesText ? 'Saving...' : 'Save Section Text'}
                                            </Button>
                                        </Box>

                                        <Divider sx={{ my: 2 }} />

                                        <DynamicResourceCards
                                            resources={resources}
                                            setResources={setResources}
                                            uploading={uploading}
                                            handleResourceFileUpload={handleResourceFileUpload}
                                            handleResourceDelete={handleResourceDelete}
                                        />

                                        {/* Save All Resources Button */}
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                            <Button
                                                variant="contained"
                                                size="large"
                                                onClick={handleSaveResources}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                Save All Resources
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* AFGEO Members Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            AFGEO Members
                                        </Typography>
                                        <Alert severity="info" sx={{ mb: 3 }}>
                                            Manage AFGEO (Association of Federation of Geoscientists of East and Southeast Asia) member organizations
                                        </Alert>

                                        {/* Section Text Settings */}
                                        <Typography variant="subtitle2" sx={{ mb: 2, color: '#6b7280', fontWeight: 600 }}>
                                            Section Header Text
                                        </Typography>
                                        <Grid container spacing={2} sx={{ mb: 3 }}>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    label="Section Label"
                                                    value={afgeoText.section_label}
                                                    onChange={(e) => setAfgeoText({ ...afgeoText, section_label: e.target.value })}
                                                    fullWidth
                                                    size="small"
                                                    helperText="e.g. OUR NETWORK"
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    label="Title"
                                                    value={afgeoText.title}
                                                    onChange={(e) => setAfgeoText({ ...afgeoText, title: e.target.value })}
                                                    fullWidth
                                                    size="small"
                                                    helperText="e.g. AFGEO Member"
                                                />
                                            </Grid>
                                            <Grid item xs={12} sm={4}>
                                                <TextField
                                                    label="Subtitle"
                                                    value={afgeoText.subtitle}
                                                    onChange={(e) => setAfgeoText({ ...afgeoText, subtitle: e.target.value })}
                                                    fullWidth
                                                    size="small"
                                                    helperText="Full description"
                                                />
                                            </Grid>
                                        </Grid>

                                        {/* AFGEO Background Image Upload */}
                                        <Box sx={{ mt: 2, p: 2, bgcolor: '#f9fafb', borderRadius: 1, border: '1px dashed #e5e7eb' }}>
                                            <Typography variant="subtitle2" sx={{ mb: 1, color: '#6b7280', fontSize: '0.8rem' }}>
                                                Section Background Image
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                {afgeoText.background && (
                                                    <Box
                                                        component="img"
                                                        src={afgeoText.background}
                                                        sx={{ width: 100, height: 60, objectFit: 'cover', borderRadius: 1, border: '1px solid #e5e7eb' }}
                                                    />
                                                )}
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    component="label"
                                                    startIcon={<UploadFileIcon />}
                                                >
                                                    {afgeoText.background ? 'Change Background' : 'Upload Background'}
                                                    <input
                                                        type="file"
                                                        hidden
                                                        accept="image/*"
                                                        onChange={async (e) => {
                                                            const file = e.target.files[0];
                                                            if (!file) return;
                                                            try {
                                                                const formData = new FormData();
                                                                formData.append('background', file);
                                                                const response = await axios.post('/admin/settings/afgeo-background', formData, {
                                                                    headers: { 'Content-Type': 'multipart/form-data' }
                                                                });
                                                                if (response.data.background_url) {
                                                                    setAfgeoText({ ...afgeoText, background: response.data.background_url });
                                                                }
                                                            } catch (error) {
                                                                console.error('Background upload error:', error);
                                                                alert('Failed to upload background');
                                                            }
                                                        }}
                                                    />
                                                </Button>
                                                {afgeoText.background && (
                                                    <Button
                                                        variant="text"
                                                        size="small"
                                                        color="error"
                                                        onClick={() => setAfgeoText({ ...afgeoText, background: '' })}
                                                    >
                                                        Remove
                                                    </Button>
                                                )}
                                            </Box>
                                        </Box>

                                        <Divider sx={{ my: 2 }} />

                                        <Typography variant="subtitle2" sx={{ mb: 2, color: '#6b7280', fontWeight: 600 }}>
                                            Member Organizations
                                        </Typography>

                                        <Grid container spacing={2}>
                                            {afgeoMembers.map((member, index) => (
                                                <Grid item xs={12} sm={6} md={4} key={index}>
                                                    <Paper sx={{ p: 2, border: '1px solid #e5e7eb' }}>
                                                        <Stack spacing={2}>
                                                            <TextField
                                                                label="Organization Name"
                                                                value={member.name}
                                                                onChange={(e) => {
                                                                    const updated = [...afgeoMembers];
                                                                    updated[index].name = e.target.value;
                                                                    setAfgeoMembers(updated);
                                                                }}
                                                                fullWidth
                                                                size="small"
                                                            />
                                                            <TextField
                                                                label="Country"
                                                                value={member.country}
                                                                onChange={(e) => {
                                                                    const updated = [...afgeoMembers];
                                                                    updated[index].country = e.target.value;
                                                                    setAfgeoMembers(updated);
                                                                }}
                                                                fullWidth
                                                                size="small"
                                                            />

                                                            {/* Logo Upload */}
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                                                {member.logo && (
                                                                    <Box
                                                                        component="img"
                                                                        src={member.logo}
                                                                        sx={{ width: 50, height: 50, objectFit: 'contain', borderRadius: 1, border: '1px solid #e5e7eb' }}
                                                                    />
                                                                )}
                                                                <Button
                                                                    variant="outlined"
                                                                    size="small"
                                                                    component="label"
                                                                    startIcon={<UploadFileIcon />}
                                                                >
                                                                    Logo
                                                                    <input
                                                                        type="file"
                                                                        hidden
                                                                        accept="image/*"
                                                                        onChange={(e) => handleAfgeoMemberLogoUpload(index, e.target.files[0])}
                                                                    />
                                                                </Button>
                                                                <IconButton
                                                                    size="small"
                                                                    color="error"
                                                                    onClick={() => removeAfgeoMember(index)}
                                                                >
                                                                    <DeleteIcon />
                                                                </IconButton>
                                                            </Box>
                                                        </Stack>
                                                    </Paper>
                                                </Grid>
                                            ))}
                                        </Grid>

                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                                            <Button
                                                variant="outlined"
                                                startIcon={<AddIcon />}
                                                onClick={addAfgeoMember}
                                                sx={{ borderColor: '#1abc9c', color: '#1abc9c' }}
                                            >
                                                Add Member
                                            </Button>
                                            <Button
                                                variant="contained"
                                                onClick={async () => {
                                                    setSavingAfgeoMembers(true);
                                                    try {
                                                        // Save members
                                                        const membersSettingId = getSettingId('afgeo_members');
                                                        if (membersSettingId) {
                                                            await router.patch(route('admin.settings.update', membersSettingId), {
                                                                value: JSON.stringify(afgeoMembers),
                                                            }, { preserveScroll: true });
                                                        } else {
                                                            await router.post(route('admin.settings.store'), {
                                                                key: 'afgeo_members',
                                                                value: JSON.stringify(afgeoMembers),
                                                                type: 'json',
                                                            }, { preserveScroll: true });
                                                        }

                                                        // Save text settings
                                                        const textSettingId = getSettingId('afgeo_text');
                                                        if (textSettingId) {
                                                            await router.patch(route('admin.settings.update', textSettingId), {
                                                                value: JSON.stringify(afgeoText),
                                                            }, { preserveScroll: true });
                                                        } else {
                                                            await router.post(route('admin.settings.store'), {
                                                                key: 'afgeo_text',
                                                                value: JSON.stringify(afgeoText),
                                                                type: 'json',
                                                            }, { preserveScroll: true });
                                                        }

                                                        alert('AFGEO Settings saved successfully!');
                                                    } catch (error) {
                                                        console.error('Save error:', error);
                                                        alert('Failed to save AFGEO Settings');
                                                    } finally {
                                                        setSavingAfgeoMembers(false);
                                                    }
                                                }}
                                                disabled={savingAfgeoMembers}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                {savingAfgeoMembers ? 'Saving...' : 'Save AFGEO Settings'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Custom Sections - Dynamic Landing Page Sections */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Custom Sections
                                        </Typography>
                                        <Alert severity="info" sx={{ mb: 3 }}>
                                            Create additional sections on the landing page (similar to AFGEO Member section)
                                        </Alert>

                                        {customSections.length === 0 ? (
                                            <Box sx={{ textAlign: 'center', py: 4, bgcolor: '#f9fafb', borderRadius: 2 }}>
                                                <Typography color="text.secondary" sx={{ mb: 2 }}>
                                                    No custom sections yet. Click "Add New Section" to create one.
                                                </Typography>
                                            </Box>
                                        ) : (
                                            <Stack spacing={3}>
                                                {customSections.map((section, sectionIndex) => (
                                                    <Paper key={sectionIndex} sx={{ p: 3, border: '1px solid #e5e7eb' }}>
                                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                                            <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#374151' }}>
                                                                Section #{sectionIndex + 1}
                                                            </Typography>
                                                            <IconButton
                                                                size="small"
                                                                color="error"
                                                                onClick={() => {
                                                                    if (confirm('Delete this section?')) {
                                                                        setCustomSections(customSections.filter((_, i) => i !== sectionIndex));
                                                                    }
                                                                }}
                                                            >
                                                                <DeleteIcon />
                                                            </IconButton>
                                                        </Box>

                                                        {/* Section Header Settings */}
                                                        <Grid container spacing={2} sx={{ mb: 2 }}>
                                                            <Grid item xs={12} sm={4}>
                                                                <TextField
                                                                    label="Section Label"
                                                                    value={section.section_label || ''}
                                                                    onChange={(e) => {
                                                                        const updated = [...customSections];
                                                                        updated[sectionIndex].section_label = e.target.value;
                                                                        setCustomSections(updated);
                                                                    }}
                                                                    fullWidth
                                                                    size="small"
                                                                    placeholder="e.g. OUR PARTNERS"
                                                                />
                                                            </Grid>
                                                            <Grid item xs={12} sm={4}>
                                                                <TextField
                                                                    label="Title"
                                                                    value={section.title || ''}
                                                                    onChange={(e) => {
                                                                        const updated = [...customSections];
                                                                        updated[sectionIndex].title = e.target.value;
                                                                        setCustomSections(updated);
                                                                    }}
                                                                    fullWidth
                                                                    size="small"
                                                                    placeholder="e.g. Our Partners"
                                                                />
                                                            </Grid>
                                                            <Grid item xs={12} sm={4}>
                                                                <TextField
                                                                    label="Subtitle"
                                                                    value={section.subtitle || ''}
                                                                    onChange={(e) => {
                                                                        const updated = [...customSections];
                                                                        updated[sectionIndex].subtitle = e.target.value;
                                                                        setCustomSections(updated);
                                                                    }}
                                                                    fullWidth
                                                                    size="small"
                                                                    placeholder="Description"
                                                                />
                                                            </Grid>
                                                        </Grid>

                                                        {/* Background Image Upload */}
                                                        <Box sx={{ mt: 2, p: 2, bgcolor: '#f9fafb', borderRadius: 1, border: '1px dashed #e5e7eb' }}>
                                                            <Typography variant="subtitle2" sx={{ mb: 1, color: '#6b7280', fontSize: '0.8rem' }}>
                                                                Section Background Image
                                                            </Typography>
                                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                                                {section.background && (
                                                                    <Box
                                                                        component="img"
                                                                        src={section.background}
                                                                        sx={{ width: 100, height: 60, objectFit: 'cover', borderRadius: 1, border: '1px solid #e5e7eb' }}
                                                                    />
                                                                )}
                                                                <Button
                                                                    variant="outlined"
                                                                    size="small"
                                                                    component="label"
                                                                    startIcon={<UploadFileIcon />}
                                                                >
                                                                    {section.background ? 'Change Background' : 'Upload Background'}
                                                                    <input
                                                                        type="file"
                                                                        hidden
                                                                        accept="image/*"
                                                                        onChange={async (e) => {
                                                                            const file = e.target.files[0];
                                                                            if (!file) return;
                                                                            try {
                                                                                const formData = new FormData();
                                                                                formData.append('background', file);
                                                                                formData.append('section_index', sectionIndex);
                                                                                const response = await axios.post('/admin/settings/custom-section-background', formData, {
                                                                                    headers: { 'Content-Type': 'multipart/form-data' }
                                                                                });
                                                                                if (response.data.background_url) {
                                                                                    const updated = [...customSections];
                                                                                    updated[sectionIndex].background = response.data.background_url;
                                                                                    setCustomSections(updated);
                                                                                }
                                                                            } catch (error) {
                                                                                console.error('Background upload error:', error);
                                                                                alert('Failed to upload background');
                                                                            }
                                                                        }}
                                                                    />
                                                                </Button>
                                                                {section.background && (
                                                                    <Button
                                                                        variant="text"
                                                                        size="small"
                                                                        color="error"
                                                                        onClick={() => {
                                                                            const updated = [...customSections];
                                                                            updated[sectionIndex].background = '';
                                                                            setCustomSections(updated);
                                                                        }}
                                                                    >
                                                                        Remove
                                                                    </Button>
                                                                )}
                                                            </Box>
                                                        </Box>

                                                        <Divider sx={{ my: 2 }} />

                                                        {/* Section Members/Items */}
                                                        <Typography variant="subtitle2" sx={{ mb: 2, color: '#6b7280' }}>
                                                            Items
                                                        </Typography>
                                                        <Grid container spacing={2}>
                                                            {(section.members || []).map((member, memberIndex) => (
                                                                <Grid item xs={12} sm={6} md={4} key={memberIndex}>
                                                                    <Paper sx={{ p: 2, border: '1px solid #e5e7eb' }}>
                                                                        <Stack spacing={1}>
                                                                            <TextField
                                                                                label="Name"
                                                                                value={member.name || ''}
                                                                                onChange={(e) => {
                                                                                    const updated = [...customSections];
                                                                                    updated[sectionIndex].members[memberIndex].name = e.target.value;
                                                                                    setCustomSections(updated);
                                                                                }}
                                                                                fullWidth
                                                                                size="small"
                                                                            />
                                                                            <TextField
                                                                                label="Description"
                                                                                value={member.country || ''}
                                                                                onChange={(e) => {
                                                                                    const updated = [...customSections];
                                                                                    updated[sectionIndex].members[memberIndex].country = e.target.value;
                                                                                    setCustomSections(updated);
                                                                                }}
                                                                                fullWidth
                                                                                size="small"
                                                                            />
                                                                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                                                                                {member.logo && (
                                                                                    <Box
                                                                                        component="img"
                                                                                        src={member.logo}
                                                                                        sx={{ width: 40, height: 40, objectFit: 'contain', borderRadius: 1, border: '1px solid #e5e7eb' }}
                                                                                    />
                                                                                )}
                                                                                <Button
                                                                                    variant="outlined"
                                                                                    size="small"
                                                                                    component="label"
                                                                                    startIcon={<UploadFileIcon />}
                                                                                    sx={{ fontSize: '0.7rem' }}
                                                                                >
                                                                                    Logo
                                                                                    <input
                                                                                        type="file"
                                                                                        hidden
                                                                                        accept="image/*"
                                                                                        onChange={async (e) => {
                                                                                            const file = e.target.files[0];
                                                                                            if (!file) return;
                                                                                            try {
                                                                                                const formData = new FormData();
                                                                                                formData.append('logo', file);
                                                                                                formData.append('section_index', sectionIndex);
                                                                                                formData.append('member_index', memberIndex);
                                                                                                const response = await axios.post('/admin/settings/custom-section-logo', formData, {
                                                                                                    headers: { 'Content-Type': 'multipart/form-data' }
                                                                                                });
                                                                                                if (response.data.logo_url) {
                                                                                                    const updated = [...customSections];
                                                                                                    updated[sectionIndex].members[memberIndex].logo = response.data.logo_url;
                                                                                                    setCustomSections(updated);
                                                                                                }
                                                                                            } catch (error) {
                                                                                                console.error('Logo upload error:', error);
                                                                                                alert('Failed to upload logo');
                                                                                            }
                                                                                        }}
                                                                                    />
                                                                                </Button>
                                                                                <IconButton
                                                                                    size="small"
                                                                                    color="error"
                                                                                    onClick={() => {
                                                                                        const updated = [...customSections];
                                                                                        updated[sectionIndex].members = updated[sectionIndex].members.filter((_, i) => i !== memberIndex);
                                                                                        setCustomSections(updated);
                                                                                    }}
                                                                                >
                                                                                    <DeleteIcon fontSize="small" />
                                                                                </IconButton>
                                                                            </Box>
                                                                        </Stack>
                                                                    </Paper>
                                                                </Grid>
                                                            ))}
                                                        </Grid>

                                                        <Button
                                                            variant="outlined"
                                                            size="small"
                                                            startIcon={<AddIcon />}
                                                            onClick={() => {
                                                                const updated = [...customSections];
                                                                if (!updated[sectionIndex].members) {
                                                                    updated[sectionIndex].members = [];
                                                                }
                                                                updated[sectionIndex].members.push({ name: '', country: '', logo: '' });
                                                                setCustomSections(updated);
                                                            }}
                                                            sx={{ mt: 2, borderColor: '#1abc9c', color: '#1abc9c' }}
                                                        >
                                                            Add Item
                                                        </Button>
                                                    </Paper>
                                                ))}
                                            </Stack>
                                        )}

                                        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
                                            <Button
                                                variant="outlined"
                                                startIcon={<AddIcon />}
                                                onClick={() => {
                                                    setCustomSections([
                                                        ...customSections,
                                                        {
                                                            section_label: 'NEW SECTION',
                                                            title: 'Section Title',
                                                            subtitle: 'Section description',
                                                            members: [],
                                                        },
                                                    ]);
                                                }}
                                                sx={{ borderColor: '#1abc9c', color: '#1abc9c' }}
                                            >
                                                Add New Section
                                            </Button>
                                            <Button
                                                variant="contained"
                                                onClick={async () => {
                                                    setSavingCustomSections(true);
                                                    try {
                                                        const settingId = getSettingId('custom_sections');
                                                        if (settingId) {
                                                            await router.patch(route('admin.settings.update', settingId), {
                                                                value: JSON.stringify(customSections),
                                                            }, { preserveScroll: true });
                                                        } else {
                                                            await router.post(route('admin.settings.store'), {
                                                                key: 'custom_sections',
                                                                value: JSON.stringify(customSections),
                                                                type: 'json',
                                                            }, { preserveScroll: true });
                                                        }
                                                        alert('Custom Sections saved successfully!');
                                                    } catch (error) {
                                                        console.error('Save error:', error);
                                                        alert('Failed to save Custom Sections');
                                                    } finally {
                                                        setSavingCustomSections(false);
                                                    }
                                                }}
                                                disabled={savingCustomSections}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                {savingCustomSections ? 'Saving...' : 'Save Custom Sections'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Submission Procedure Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Submission Procedure
                                        </Typography>
                                        <Alert severity="info" sx={{ mb: 3 }}>
                                            Manage the submission procedure steps shown on the landing page. You can add new sections and steps.
                                        </Alert>

                                        {/* FAQ Text Settings */}
                                        <Box sx={{ mb: 3, p: 2, bgcolor: '#f9fafb', borderRadius: 1, border: '1px dashed #e5e7eb' }}>
                                            <Typography variant="subtitle2" sx={{ mb: 2, color: '#6b7280', fontWeight: 600, fontSize: '0.85rem' }}>
                                                Section Text Settings
                                            </Typography>
                                            <Stack spacing={2}>
                                                <TextField
                                                    label="Section Title"
                                                    fullWidth
                                                    size="small"
                                                    value={faqText.title}
                                                    onChange={(e) => setFaqText({ ...faqText, title: e.target.value })}
                                                    placeholder="e.g. FREQUENTLY ASKED QUESTION"
                                                />
                                                <TextField
                                                    label="Section Subtitle"
                                                    fullWidth
                                                    size="small"
                                                    value={faqText.subtitle}
                                                    onChange={(e) => setFaqText({ ...faqText, subtitle: e.target.value })}
                                                    placeholder="e.g. Follow these simple steps to submit your abstract..."
                                                />
                                                <Button
                                                    variant="contained"
                                                    size="small"
                                                    onClick={saveFaqText}
                                                    disabled={savingFaqText}
                                                    sx={{ alignSelf: 'flex-start', backgroundColor: '#1abc9c', '&:hover': { backgroundColor: '#16a085' } }}
                                                >
                                                    {savingFaqText ? 'Saving...' : 'Save Text Settings'}
                                                </Button>
                                            </Stack>
                                        </Box>

                                        {/* Section Background Image Upload */}
                                        <Box sx={{ mb: 3, p: 2, bgcolor: '#f9fafb', borderRadius: 1, border: '1px dashed #e5e7eb' }}>
                                            <Typography variant="subtitle2" sx={{ mb: 1, color: '#6b7280', fontWeight: 600, fontSize: '0.85rem' }}>
                                                Section Background Image
                                            </Typography>
                                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                                                {faqBackground.url && (
                                                    <Box
                                                        component="img"
                                                        src={faqBackground.url}
                                                        sx={{ width: 120, height: 70, objectFit: 'cover', borderRadius: 1, border: '1px solid #e5e7eb' }}
                                                    />
                                                )}
                                                <Button
                                                    variant="outlined"
                                                    size="small"
                                                    component="label"
                                                    startIcon={<UploadFileIcon />}
                                                    disabled={uploadingFaqBackground}
                                                    sx={{ borderColor: '#1abc9c', color: '#1abc9c' }}
                                                >
                                                    {uploadingFaqBackground ? 'Uploading...' : (faqBackground.url ? 'Change Background' : 'Upload Background')}
                                                    <input
                                                        type="file"
                                                        hidden
                                                        accept="image/*"
                                                        onChange={(e) => handleFaqBackgroundUpload(e.target.files[0])}
                                                    />
                                                </Button>
                                                {faqBackground.url && (
                                                    <Button
                                                        variant="outlined"
                                                        size="small"
                                                        color="error"
                                                        startIcon={<DeleteIcon />}
                                                        onClick={removeFaqBackground}
                                                    >
                                                        Remove
                                                    </Button>
                                                )}
                                            </Box>
                                            {faqBackground.filename && (
                                                <Typography variant="caption" sx={{ display: 'block', mt: 1, color: '#9ca3af' }}>
                                                    Current: {faqBackground.filename}
                                                </Typography>
                                            )}
                                        </Box>

                                        {/* Dynamic Sections */}
                                        {submissionProcedure.map((section, sectionIndex) => (
                                            <Box key={sectionIndex} sx={{ mb: 4, p: 2, bgcolor: '#f9fafb', borderRadius: 2, border: '1px solid #e5e7eb' }}>
                                                {/* Section Header */}
                                                <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 2 }}>
                                                    <TextField
                                                        value={section.title}
                                                        onChange={(e) => updateSectionTitle(sectionIndex, e.target.value)}
                                                        size="small"
                                                        sx={{
                                                            flex: 1,
                                                            '& .MuiOutlinedInput-root': {
                                                                fontWeight: 600,
                                                                '&.Mui-focused fieldset': {
                                                                    borderColor: '#1abc9c',
                                                                },
                                                            },
                                                        }}
                                                        placeholder="Section Title"
                                                    />
                                                    <IconButton
                                                        onClick={() => removeSubmissionProcedureSection(sectionIndex)}
                                                        color="error"
                                                        disabled={submissionProcedure.length <= 1}
                                                        title="Remove Section"
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </Box>

                                                {/* Section Items */}
                                                <Stack spacing={2}>
                                                    {section.items.map((item, itemIndex) => (
                                                        <Box key={itemIndex} sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                                                            <TextField
                                                                fullWidth
                                                                label={`Step ${itemIndex + 1} Text`}
                                                                value={item.text}
                                                                onChange={(e) => updateSubmissionProcedure(sectionIndex, itemIndex, 'text', e.target.value)}
                                                                size="small"
                                                                sx={{
                                                                    '& .MuiOutlinedInput-root': {
                                                                        '&.Mui-focused fieldset': {
                                                                            borderColor: '#1abc9c',
                                                                        },
                                                                    },
                                                                }}
                                                            />
                                                            <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', minWidth: 220 }}>
                                                                <Button
                                                                    variant="outlined"
                                                                    component="label"
                                                                    size="small"
                                                                    startIcon={<UploadFileIcon />}
                                                                    disabled={uploadingProcedurePdf === `${sectionIndex}_${itemIndex}`}
                                                                    sx={{
                                                                        borderColor: item.link ? '#1abc9c' : '#ccc',
                                                                        color: item.link ? '#1abc9c' : '#666',
                                                                        minWidth: 120,
                                                                        '&:hover': { borderColor: '#16a085' },
                                                                    }}
                                                                >
                                                                    {uploadingProcedurePdf === `${sectionIndex}_${itemIndex}` ? 'Uploading...' : (item.filename || 'Upload PDF')}
                                                                    <input
                                                                        type="file"
                                                                        hidden
                                                                        accept=".pdf"
                                                                        onChange={(e) => handleSubmissionProcedurePdfUpload(sectionIndex, itemIndex, e.target.files[0])}
                                                                    />
                                                                </Button>
                                                                {item.link && (
                                                                    <IconButton
                                                                        size="small"
                                                                        onClick={() => window.open(item.link, '_blank')}
                                                                        sx={{ color: '#1abc9c' }}
                                                                        title="View PDF"
                                                                    >
                                                                        <DescriptionIcon fontSize="small" />
                                                                    </IconButton>
                                                                )}
                                                            </Box>
                                                            <IconButton
                                                                onClick={() => removeSubmissionProcedureItem(sectionIndex, itemIndex)}
                                                                color="error"
                                                                disabled={section.items.length <= 1}
                                                            >
                                                                <DeleteIcon />
                                                            </IconButton>
                                                        </Box>
                                                    ))}
                                                    <Button
                                                        startIcon={<AddIcon />}
                                                        variant="outlined"
                                                        onClick={() => addSubmissionProcedureItem(sectionIndex)}
                                                        sx={{
                                                            alignSelf: 'flex-start',
                                                            borderColor: '#1abc9c',
                                                            color: '#1abc9c',
                                                            '&:hover': { borderColor: '#16a085', backgroundColor: 'rgba(26, 188, 156, 0.04)' }
                                                        }}
                                                    >
                                                        Add Step
                                                    </Button>
                                                </Stack>
                                            </Box>
                                        ))}

                                        {/* Add Section Button */}
                                        <Button
                                            startIcon={<AddIcon />}
                                            variant="contained"
                                            onClick={addSubmissionProcedureSection}
                                            sx={{
                                                mb: 3,
                                                backgroundColor: '#0d7a6a',
                                                '&:hover': { backgroundColor: '#095c50' }
                                            }}
                                        >
                                            Add New Section
                                        </Button>

                                        {/* Save Button */}
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                                            <Button
                                                variant="contained"
                                                onClick={saveSubmissionProcedure}
                                                disabled={savingSubmissionProcedure}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                {savingSubmissionProcedure ? 'Saving...' : 'Save Submission Procedure'}
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>


                                {/* Timeline Section */}
                                <Card elevation={0} sx={sectionCardSx}>
                                    <CardContent>
                                        <Typography variant="h6" sx={sectionTitleSx}>
                                            Conference Timeline
                                        </Typography>
                                        <Alert severity="info" sx={{ mb: 3 }}>
                                            Manage important conference dates and milestones
                                        </Alert>

                                        <DynamicTimelineCards
                                            timeline={timeline}
                                            setTimeline={setTimeline}
                                            handleTimelineDelete={handleTimelineDelete}
                                        />

                                        {/* Save All Timeline Button */}
                                        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 3 }}>
                                            <Button
                                                variant="contained"
                                                size="large"
                                                onClick={handleSaveTimeline}
                                                sx={{
                                                    backgroundColor: '#1abc9c',
                                                    '&:hover': { backgroundColor: '#16a085' },
                                                }}
                                            >
                                                Save All Timeline
                                            </Button>
                                        </Box>
                                    </CardContent>
                                </Card>

                                {/* Save Button */}
                                <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2 }}>
                                    <Button
                                        variant="outlined"
                                        size="large"
                                        onClick={() => window.open('/', '_blank')}
                                        sx={{
                                            borderColor: '#1abc9c',
                                            color: '#1abc9c',
                                            '&:hover': {
                                                borderColor: '#16a085',
                                                backgroundColor: 'rgba(26, 188, 156, 0.04)'
                                            },
                                            px: 4,
                                        }}
                                    >
                                        Preview Landing Page
                                    </Button>
                                    <Button
                                        variant="contained"
                                        size="large"
                                        onClick={saveLandingPageSettings}
                                        sx={{
                                            backgroundColor: '#1abc9c',
                                            '&:hover': { backgroundColor: '#16a085' },
                                            px: 4,
                                        }}
                                    >
                                        Save All Settings
                                    </Button>
                                </Box>
                            </Stack>
                        </Box>
                    </TabPanel>

                    {/* Submission Deadline Tab */}
                    <TabPanel value={tabValue} index={1}>
                        <Box sx={{ p: 3 }}>
                            <Alert severity="success" sx={{ mb: 3 }}>
                                <Typography variant="body2">
                                    <strong>Active Settings:</strong> Configure when users can submit their papers for the conference.
                                </Typography>
                            </Alert>

                            <Card elevation={0} sx={sectionCardSx}>
                                <CardContent sx={{ p: 3 }}>
                                    <Box component="form" onSubmit={handleDeadlineSubmit}>
                                        <Stack spacing={3}>
                                            {/* Enable/Disable Toggle */}
                                            <Box>
                                                <Typography variant="h6" sx={sectionTitleSx}>
                                                    Submission Control
                                                </Typography>
                                                <FormControlLabel
                                                    control={
                                                        <Switch
                                                            checked={deadlineData.submission_enabled}
                                                            onChange={(e) => setDeadlineData('submission_enabled', e.target.checked)}
                                                            sx={{
                                                                '& .MuiSwitch-switchBase.Mui-checked': {
                                                                    color: '#1abc9c',
                                                                },
                                                                '& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track': {
                                                                    backgroundColor: '#1abc9c',
                                                                },
                                                            }}
                                                        />
                                                    }
                                                    label={
                                                        <Box>
                                                            <Typography sx={{ fontWeight: 600 }}>
                                                                {deadlineData.submission_enabled ? '✅ Submissions Enabled' : '🚫 Submissions Disabled'}
                                                            </Typography>
                                                            <Typography variant="caption" color="text.secondary">
                                                                {deadlineData.submission_enabled
                                                                    ? 'Users can submit papers (subject to deadline dates below)'
                                                                    : 'All submissions are currently blocked'
                                                                }
                                                            </Typography>
                                                        </Box>
                                                    }
                                                />
                                            </Box>

                                            {/* Deadline Dates */}
                                            <Box>
                                                <Typography variant="h6" sx={sectionTitleSx}>
                                                    Submission Period
                                                </Typography>

                                                <Stack spacing={2}>
                                                    <TextField
                                                        fullWidth
                                                        type="datetime-local"
                                                        label="Start Date & Time"
                                                        value={deadlineData.submission_deadline_start}
                                                        onChange={(e) => setDeadlineData('submission_deadline_start', e.target.value)}
                                                        error={!!deadlineErrors.submission_deadline_start}
                                                        helperText={deadlineErrors.submission_deadline_start || 'When submissions will open (leave empty for no start restriction)'}
                                                        InputLabelProps={{ shrink: true }}
                                                        sx={inputSx}
                                                    />

                                                    <TextField
                                                        fullWidth
                                                        type="datetime-local"
                                                        label="End Date & Time"
                                                        value={deadlineData.submission_deadline_end}
                                                        onChange={(e) => setDeadlineData('submission_deadline_end', e.target.value)}
                                                        error={!!deadlineErrors.submission_deadline_end}
                                                        helperText={deadlineErrors.submission_deadline_end || 'When submissions will close (leave empty for no end restriction)'}
                                                        InputLabelProps={{ shrink: true }}
                                                        sx={inputSx}
                                                    />
                                                </Stack>
                                            </Box>

                                            {/* Info Alert */}
                                            <Alert severity="info">
                                                <Typography variant="body2">
                                                    <strong>Note:</strong> Users will not be able to submit new papers outside the specified deadline period.
                                                    The "New Submission" button will be disabled and show a notification about the deadline.
                                                </Typography>
                                            </Alert>

                                            {/* Error Display */}
                                            {deadlineErrors.error && (
                                                <Alert severity="error">
                                                    {deadlineErrors.error}
                                                </Alert>
                                            )}

                                            {/* Save Button */}
                                            <Box sx={{ display: 'flex', justifyContent: 'flex-end', pt: 2, gap: 2 }}>
                                                <Button
                                                    variant="outlined"
                                                    onClick={() => window.location.reload()}
                                                    sx={{
                                                        color: c.textMuted,
                                                        borderColor: c.cardBorder,
                                                        borderRadius: '10px',
                                                        textTransform: 'none',
                                                        fontWeight: 600,
                                                        '&:hover': {
                                                            borderColor: '#1abc9c',
                                                            backgroundColor: isDark ? 'rgba(26,188,156,0.06)' : '#f9fafb',
                                                        },
                                                    }}
                                                >
                                                    Reset
                                                </Button>
                                                <Button
                                                    type="submit"
                                                    variant="contained"
                                                    disabled={processingDeadline}
                                                    sx={tealBtnSx}
                                                >
                                                    {processingDeadline ? 'Saving...' : 'Save Settings'}
                                                </Button>
                                            </Box>
                                        </Stack>
                                    </Box>
                                </CardContent>
                            </Card>
                        </Box>
                    </TabPanel>

                    {/* Pricing Settings Tab */}
                    <TabPanel value={tabValue} index={2}>
                        <PricingSettingsTab initialPricing={initialPricing} inputSx={inputSx} tealBtnSx={tealBtnSx} sectionCardSx={sectionCardSx} sectionTitleSx={sectionTitleSx} isDark={isDark} c={c} />
                    </TabPanel>

                    {/* Payment Gateway Tab */}
                    <TabPanel value={tabValue} index={3}>
                        <PaymentGatewayTab inputSx={inputSx} tealBtnSx={tealBtnSx} sectionCardSx={sectionCardSx} sectionTitleSx={sectionTitleSx} isDark={isDark} c={c} settings={settings} getSettingValue={getSettingValue} />
                    </TabPanel>

                    {/* Menu Visibility Tab */}
                    <TabPanel value={tabValue} index={4}>
                        <MenuVisibilityTab inputSx={inputSx} tealBtnSx={tealBtnSx} sectionCardSx={sectionCardSx} sectionTitleSx={sectionTitleSx} isDark={isDark} c={c} settings={settings} getSettingValue={getSettingValue} getSettingId={getSettingId} />
                    </TabPanel>

                    {/* Dashboard Announcement Tab */}
                    <TabPanel value={tabValue} index={5}>
                        <DashboardAnnouncementTab inputSx={inputSx} tealBtnSx={tealBtnSx} sectionCardSx={sectionCardSx} sectionTitleSx={sectionTitleSx} isDark={isDark} c={c} settings={settings} getSettingValue={getSettingValue} />
                    </TabPanel>

                    {/* Visitor Tickets Tab */}
                    <TabPanel value={tabValue} index={6}>
                        <VisitorTicketsTab inputSx={inputSx} tealBtnSx={tealBtnSx} sectionCardSx={sectionCardSx} sectionTitleSx={sectionTitleSx} isDark={isDark} c={c} settings={settings} getSettingValue={getSettingValue} />
                    </TabPanel>
                </Card>
            </Box>
        </SidebarLayout>
    );
}
