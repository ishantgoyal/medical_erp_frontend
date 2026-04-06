import React, { useEffect, useState } from 'react';
import { Card, Col, Row, Statistic, List, Typography, notification, Button, Space, Modal, Table, Tag } from 'antd';
import { ArrowUpOutlined, WarningOutlined, MedicineBoxOutlined, ShoppingCartOutlined, PlusOutlined } from '@ant-design/icons';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { DASHBOARD_API } from '../apis/apis';
import MedicalLoader from "../widgets/loader";

const { Title, Text } = Typography;
const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

const OwnerDashboard = () => {
  const [loader, setLoader] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalType, setModalType] = useState(''); 
  const [stats, setStats] = useState({
    todaySales: 0, todayProfit: 0, lowStockCount: 0, expiryCount: 0,
    topMedicines: [], categorySales: [], recentSales: [],
    lowStockDetails: [], expiryDetails: [] 
  });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const res = await DASHBOARD_API();
      if (res?.data?.status) {
        setStats(res.data.data);
      }
    } catch (err) {
      notification.error({ message: "Dashboard error!" });
    } finally { setLoader(false); }
  };

  const showDetails = (type) => {
    setModalType(type);
    setIsModalOpen(true);
  };

  const modalColumns = [
    { title: 'Medicine', dataIndex: 'medicine_name', key: 'medicine_name', render: (t, r) => <b>{t || r.name}</b> },
    { title: 'Batch', dataIndex: 'batch_no', key: 'batch_no' },
    { 
      title: modalType === 'lowStock' ? 'Stock Left' : 'Expiry Date', 
      dataIndex: modalType === 'lowStock' ? 'stock' : 'expiry_date', 
      key: 'val',
      render: (text) => <Tag color="red">{text}</Tag>
    },
  ];

  if (loader) return <MedicalLoader />;

  return (
    <div style={{ padding: '24px', background: '#f0f2f5', minHeight: '100vh' }}>
      <Title level={2}>Pharmacy Analytics</Title>

      {/* 1. Top Stats Cards */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic title="Today Sales" value={stats.todaySales} prefix="₹" valueStyle={{ color: '#3f8600' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card bordered={false} hoverable>
            <Statistic title="Today Profit" value={stats.todayProfit} prefix="₹" valueStyle={{ color: '#1890ff' }} suffix={<ArrowUpOutlined />} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} onClick={() => showDetails('lowStock')} style={{ cursor: 'pointer' }}>
          <Card bordered={false} hoverable style={{ borderBottom: '4px solid #faad14' }}>
            <Statistic title="Low Stock" value={stats.lowStockCount} prefix={<WarningOutlined />} valueStyle={{ color: '#faad14' }} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6} onClick={() => showDetails('expiry')} style={{ cursor: 'pointer' }}>
          <Card bordered={false} hoverable style={{ borderBottom: '4px solid #cf1322' }}>
            <Statistic title="Expiry Alert" value={stats.expiryCount} prefix={<MedicineBoxOutlined />} valueStyle={{ color: '#cf1322' }} />
          </Card>
        </Col>
      </Row>

      {/* 2. Charts Section */}
      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={12}>
          <Card title="Top 5 Selling Medicines" bordered={false}>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <BarChart data={stats.topMedicines}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" /> <YAxis /> <Tooltip cursor={{fill: '#f5f5f5'}} />
                  <Bar dataKey="value" fill="#1890ff" radius={[4, 4, 0, 0]} barSize={40} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="Sales by Category" bordered={false}>
            <div style={{ width: '100%', height: 300 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={stats.categorySales} dataKey="value" nameKey="type" cx="50%" cy="50%" outerRadius={80} label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}>
                    {stats.categorySales.map((entry, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                  </Pie>
                  <Tooltip /> <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>

      {/* 3. Recent Transactions & Quick Actions (Wapas Add Kar Diya!) */}
      <Row gutter={[16, 16]} style={{ marginTop: '24px' }}>
        <Col xs={24} lg={16}>
          <Card title="Recent Transactions" bordered={false}>
            <List
              dataSource={stats.recentSales}
              renderItem={(item) => (
                <List.Item extra={<Text strong style={{color: '#3f8600'}}>₹{item.grand_total}</Text>}>
                  <List.Item.Meta 
                    title={item.patient_name || "Walking Customer"} 
                    description={`Bill: ${item.invoice_no} | Date: ${new Date(item.bill_date).toLocaleDateString()}`} 
                  />
                </List.Item>
              )}
            />
          </Card>
        </Col>
        <Col xs={24} lg={8}>
          <Card title="Quick Actions" bordered={false}>
            <Space direction="vertical" style={{ width: '100%' }}>
              <Button type="primary" block icon={<PlusOutlined />} size="large" style={{height: '50px'}}>
                Add Purchase
              </Button>
              <Button block icon={<ShoppingCartOutlined />} size="large" style={{height: '50px'}}>
                New Sale
              </Button>
            </Space>
          </Card>
        </Col>
      </Row>

      {/* Details Modal */}
      <Modal
        title={modalType === 'lowStock' ? "Low Stock Medicines List" : "Near Expiry Medicines List"}
        open={isModalOpen}
        onCancel={() => setIsModalOpen(false)}
        footer={[<Button key="close" onClick={() => setIsModalOpen(false)}>OK</Button>]}
        width={700}
      >
        <Table 
          dataSource={modalType === 'lowStock' ? stats.lowStockDetails : stats.expiryDetails} 
          columns={modalColumns} 
          pagination={{ pageSize: 5 }}
          rowKey={(r, i) => i}
        />
      </Modal>
    </div>
  );
};

export default OwnerDashboard;