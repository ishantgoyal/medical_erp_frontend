import React, { useState, useEffect } from 'react';
import "./layout.css";
import { Layout, Button, theme, Avatar, Tag, Divider, Input, Badge, Tooltip, Space, Modal } from 'antd';
import {
    MenuFoldOutlined,
    MenuUnfoldOutlined,
    DashboardOutlined,
    LoginOutlined,
    MedicineBoxOutlined,
    ShopOutlined,
    FileTextOutlined,
    UsergroupAddOutlined,
    TransactionOutlined,
    SettingOutlined,
    DatabaseOutlined,
    HourglassOutlined,
    ExportOutlined,
    RollbackOutlined,
    SearchOutlined,
    BellOutlined,
    CalculatorOutlined,
    UserOutlined,
    ExclamationCircleOutlined,
    PlusOutlined
} from '@ant-design/icons';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

const { Header, Sider, Content, Footer } = Layout;
const { confirm } = Modal;

const MainLayout = () => {
    const [collapsed, setCollapsed] = useState(false);
    const [currentTime, setCurrentTime] = useState(new Date());

    const [shopInfo, setShopInfo] = useState({
        name: "Loading...",
        location: "India",
        mobile: "",
        dl_number: "",
        gst_number: ""
    });

    const navigate = useNavigate();
    const location = useLocation();
    const location_pathname = location.pathname;

    const {
        token: { colorBgContainer, borderRadiusLG },
    } = theme.useToken();

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        const storedUser = localStorage.getItem("user_data");
        if (storedUser) {
            const parsedUser = JSON.parse(storedUser);
            setShopInfo({
                name: parsedUser.shop_name || "My Medical Shop",
                location: parsedUser.shop_address || "Location N/A",
                mobile: parsedUser.mobile,
                dl_number: parsedUser.dl_number || "N/A",
                gst_number: parsedUser.gst_number || "N/A"
            });
        }
    }, []);

    const handleLogout = () => {
        confirm({
            title: 'Do you want to Logout?',
            icon: <ExclamationCircleOutlined />,
            content: 'All unsaved data will be lost.',
            okText: 'Yes, Logout',
            cancelText: 'No',
            okType: 'danger',
            onOk() {
                localStorage.clear();
                sessionStorage.clear();
                window.location.href = '/login';
            },
            onCancel() {
                console.log('Logout Cancelled');
            },
        });
    };

    return (
        <Layout>
            <Sider
                trigger={null}
                collapsible
                collapsed={collapsed}
                width={260}
                style={{ backgroundColor: "#900000" }}
            >
                <div className="logo-user-box" style={{ padding: collapsed ? '20px 10px' : '20px', textAlign: 'center', color: 'white' }}>
                    {!collapsed ? (
                        <>
                            <Avatar size={54} icon={<ShopOutlined />} style={{ backgroundColor: 'white', color: '#900000', marginBottom: 10 }} />
                            <h3 style={{ color: 'white', margin: 0, fontWeight: 'bold', fontSize: '18px', lineHeight: '1.2' }}>
                                {shopInfo.name}
                            </h3>
                            <div style={{ fontSize: '12px', opacity: 0.8, marginBottom: 8 }}>{shopInfo.location}</div>

                            <div style={{ background: 'rgba(0,0,0,0.2)', padding: '8px', borderRadius: '6px', fontSize: '11px', textAlign: 'left' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ opacity: 0.7 }}>DL No:</span><span style={{ fontWeight: 'bold' }}>{shopInfo.dl_number}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                                    <span style={{ opacity: 0.7 }}>GSTIN:</span><span style={{ fontWeight: 'bold' }}>{shopInfo.gst_number}</span>
                                </div>
                            </div>
                            <Divider style={{ borderColor: 'rgba(255,255,255,0.2)', margin: '15px 0' }} />
                        </>
                    ) : (
                        <Avatar shape="square" size="large" icon={<ShopOutlined />} style={{ backgroundColor: 'rgba(255,255,255,0.2)' }} />
                    )}
                </div>

                <ul className="main-menu" style={{ padding: 0 }}>
                    <li className={location_pathname === '/dashboard' ? 'active' : ''} onClick={() => navigate("/dashboard")}>
                        <DashboardOutlined /> {!collapsed && "Dashboard"}
                    </li>

                    <li className={location_pathname === '/supplier-list' ? 'active' : ''} onClick={() => navigate("/supplier-list")}>
                        <UsergroupAddOutlined /> {!collapsed && "Suppliers"}
                    </li>

                    <li className={location_pathname === '/product-list' ? 'active' : ''} onClick={() => navigate("/product-list")}>
                        <PlusOutlined /> {!collapsed && "New Product"}
                    </li>

                    <li className={location_pathname === '/purchase-list' ? 'active' : ''} onClick={() => navigate("/purchase-list")}>
                        <MedicineBoxOutlined /> {!collapsed && "Purchases"}
                    </li>

                    <li className={location_pathname === '/sales-list' ? 'active' : ''} onClick={() => navigate("/sales-list")}>
                        <MedicineBoxOutlined /> {!collapsed && "Sales"}
                    </li>

                    <li className={location_pathname === '/stock-view' ? 'active' : ''} onClick={() => navigate("/stock-view")}>
                        <DatabaseOutlined /> {!collapsed && "Stock Status"}
                    </li>





                    {/* <li className={location_pathname === '/sales-return-list-view' ? 'active' : ''} onClick={() => navigate("/sales-return-list-view")}>
                        <RollbackOutlined /> {!collapsed && "Sales Return"}
                    </li> */}

                    <li className={location_pathname === '/addsupplierpayment' ? 'active' : ''} onClick={() => navigate("/addsupplierpayment")}>
                        <TransactionOutlined /> {!collapsed && "Supplier Payment"}
                    </li>

                    <li className={location_pathname === '/supplierledger' ? 'active' : ''} onClick={() => navigate("/supplierledger")}>
                        <FileTextOutlined /> {!collapsed && "Supplier Ledger"}
                    </li>



                    <li className={location_pathname === '/settings' ? 'active' : ''} onClick={() => navigate("/settings")}>
                        <SettingOutlined /> {!collapsed && "Settings"}
                    </li>

                    <li onClick={handleLogout} style={{ marginTop: '20px', borderTop: '1px solid rgba(255,255,255,0.1)' }}>
                        <LoginOutlined /> {!collapsed && "Logout"}
                    </li>
                </ul>
            </Sider>

            <Layout>
                <Header style={{
                    padding: '0 20px',
                    background: colorBgContainer,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    boxShadow: '0 2px 8px #f0f1f2',
                    zIndex: 1
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                        <Button
                            type="text"
                            icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
                            onClick={() => setCollapsed(!collapsed)}
                            style={{ fontSize: '16px', width: 64, height: 64 }}
                        />

                        <div className="header-search">
                            <Input
                                prefix={<SearchOutlined style={{ color: '#bfbfbf' }} />}
                                placeholder="Search Medicine (Ctrl + F)"
                                style={{ width: 300, borderRadius: '6px', background: '#f5f5f5', border: 'none' }}
                            />
                        </div>
                    </div>

                    <Space size={25}>
                        <Tooltip title="Calculator">
                            <Button shape="circle" icon={<CalculatorOutlined />} />
                        </Tooltip>

                        <Tooltip title="Alerts">
                            <Badge count={5} size="small">
                                <Button shape="circle" icon={<BellOutlined />} />
                            </Badge>
                        </Tooltip>

                        <div style={{ textAlign: 'right', lineHeight: '1.2', display: 'none', md: 'block' }}>
                            <div style={{ fontSize: '14px', fontWeight: 'bold' }}>
                                {currentTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </div>
                            <div style={{ fontSize: '11px', color: '#888' }}>
                                {currentTime.toLocaleDateString()}
                            </div>
                        </div>

                        <Divider type="vertical" style={{ height: '30px' }} />

                        <Space>
                            <Avatar style={{ backgroundColor: '#87d068' }} icon={<UserOutlined />} />
                            <div style={{ lineHeight: '1.2' }}>
                                <span style={{ display: 'block', fontWeight: 'bold', fontSize: '13px' }}>
                                    {shopInfo.name.split(" ")[0]}
                                </span>
                                <span style={{ fontSize: '10px', color: '#888' }}>Admin</span>
                            </div>
                        </Space>
                    </Space>
                </Header>

                <Content style={{ margin: '24px 16px', padding: 24, minHeight: window.innerHeight, background: colorBgContainer, borderRadius: borderRadiusLG }}>
                    <Outlet />
                </Content>

                <Footer style={{ padding: '5px 20px', background: '#001529', color: 'white', height: '40px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '12px', borderTop: '2px solid #900000' }}>
                    <div style={{ display: 'flex', gap: '20px' }}>
                        <span>📞 <b>Support:</b> 98765-43210</span>
                        <span>🟢 <b>System:</b> Online</span>
                    </div>
                    <div style={{ opacity: 0.6 }}>v1.0.2</div>
                </Footer>
            </Layout>
        </Layout>
    );
};

export default MainLayout;