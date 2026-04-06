import React, { useEffect, useState } from 'react';
import { Table, Button, Card, Modal, Input, Row, Col, Tag, message } from 'antd';
import { PlusOutlined, EyeOutlined, SearchOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { SALES_RETURN_LIST_API, SALES_RETURN_DETAILS_API } from '../../apis/apis';
import moment from 'moment';

const SaleReturnList = () => {
    const navigate = useNavigate();
    const [returns, setReturns] = useState([]);
    const [filteredData, setFilteredData] = useState([]);
    const [detail, setDetail] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const fetchReturns = async () => {
        setLoading(true);
        try {
            const res = await SALES_RETURN_LIST_API();
            // CHANGE: status ki jagah success check
            if (res.data.success) {
                setReturns(res.data.data);
                setFilteredData(res.data.data);
            }
        } catch (error) {
            message.error("Error fetching list");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchReturns();
    }, []);

    const onSearch = (value) => {
        const filtered = returns.filter(item => 
            item.return_no.toLowerCase().includes(value.toLowerCase()) || 
            (item.invoice_no && item.invoice_no.toLowerCase().includes(value.toLowerCase()))
        );
        setFilteredData(filtered);
    };

    const handleViewDetail = async (id) => {
        try {
            const res = await SALES_RETURN_DETAILS_API(id);
            if (res.data.success) {
                setDetail(res.data.data);
                setIsModalOpen(true);
            }
        } catch (error) {
            message.error("Error fetching details");
        }
    };

    const columns = [
        { title: 'Return No', dataIndex: 'return_no', key: 'return_no' },
        { 
            title: 'Invoice No', 
            dataIndex: 'invoice_no', // Database match: invoice_no
            key: 'invoice_no',
            render: (text) => <Tag color="blue">{text}</Tag>
        },
        { title: 'Patient Name', dataIndex: 'patient_name', key: 'patient_name' },
        { 
            title: 'Date', 
            dataIndex: 'return_date', 
            render: (date) => moment(date).format('DD-MM-YYYY') 
        },
        { 
            title: 'Amount', 
            dataIndex: 'total_amount', 
            render: (amt) => `₹${parseFloat(amt).toFixed(2)}` 
        },
        { 
            title: 'Action', 
            render: (record) => (
                <Button type="primary" ghost icon={<EyeOutlined />} onClick={() => handleViewDetail(record.id)}>
                    View Items
                </Button>
            )
        }
    ];

    return (
        <div style={{ padding: '24px' }}>
            <Card title={<h2>Sales Return History</h2>} extra={
                <Button type="primary" size="large" icon={<PlusOutlined />} onClick={() => navigate('/sales-return-add')}>
                    New Sales Return
                </Button>
            }>
                <Row style={{ marginBottom: 16 }}>
                    <Col span={8}>
                        <Input placeholder="Search..." prefix={<SearchOutlined />} onChange={(e) => onSearch(e.target.value)} allowClear />
                    </Col>
                </Row>
                <Table dataSource={filteredData} columns={columns} rowKey="id" loading={loading} />
            </Card>

            <Modal title="Returned Items Detail" open={isModalOpen} onCancel={() => setIsModalOpen(false)} footer={null} width={700}>
                <Table 
                    dataSource={detail} 
                    rowKey="id"
                    columns={[
                        { title: 'Medicine Name', dataIndex: 'medicine_name' },
                        { title: 'Batch', dataIndex: 'batch_no' },
                        { title: 'Qty', dataIndex: 'return_qty' },
                        { title: 'Rate', dataIndex: 'rate' },
                        { title: 'Total', render: (record) => (record.return_qty * record.rate).toFixed(2) }
                    ]} 
                    pagination={false}
                />
            </Modal>
        </div>
    );
};

export default SaleReturnList;