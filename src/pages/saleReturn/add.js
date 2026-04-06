import React, { useState } from 'react';
import { Table, Input, Button, Card, Row, Col, message, InputNumber, DatePicker } from 'antd';
import { SearchOutlined, SaveOutlined } from '@ant-design/icons';
import { GET_BILL_FOR_RETURN_API, ADD_SALES_RETURN_API } from '../../apis/apis';
import moment from 'moment';

const SalesReturn = () => {
    const [billNo, setBillNo] = useState('');
    const [loading, setLoading] = useState(false);
    const [billData, setBillData] = useState([]); 
    const [remarks, setRemarks] = useState('');
    const [returnDate, setReturnDate] = useState(moment());

    const handleSearchBill = async () => {
        if (!billNo) return message.warning("Please enter a bill number or name");
        setLoading(true);
        try {
            const res = await GET_BILL_FOR_RETURN_API(billNo);
            // CHANGE: status ki jagah success
            if (res.data.success) {
                const dataWithQty = res.data.data.map(item => ({ ...item, return_qty: 0 }));
                setBillData(dataWithQty);
                message.success("Bill Found!");
            }
        } catch (err) {
            message.error("Bill not found!");
            setBillData([]);
        } finally {
            setLoading(false);
        }
    };

    const handleQtyChange = (value, record) => {
        // Validation: sold_qty se zyada return nahi ho sakta
        if (value > record.sold_qty) {
            return message.error("Cannot return more than sold quantity!");
        }
        const newData = [...billData];
        const index = newData.findIndex(item => item.stock_id === record.stock_id);
        newData[index].return_qty = value;
        setBillData(newData);
    };

    const handleSubmitReturn = async () => {
        const itemsToReturn = billData.filter(item => item.return_qty > 0);
        
        if (itemsToReturn.length === 0) {
            return message.warning("Please enter return quantity");
        }

        const total_amount = itemsToReturn.reduce((sum, item) => sum + (item.return_qty * item.rate), 0);

        const body = {
            sale_id: billData[0].sale_id,
            return_date: returnDate.format('YYYY-MM-DD'),
            total_amount: total_amount,
            remarks: remarks,
            items: itemsToReturn
        };

        try {
            const res = await ADD_SALES_RETURN_API(body);
            // CHANGE: status ki jagah success
            if (res.data.success) {
                message.success("Return processed successfully!");
                setBillData([]);
                setBillNo('');
                setRemarks('');
            }
        } catch (err) {
            message.error("Failed to save return");
        }
    };

    const columns = [
        { title: 'Medicine Name', dataIndex: 'medicine_name' },
        { title: 'Batch', dataIndex: 'batch_no' },
        { title: 'Sold Qty', dataIndex: 'sold_qty' },
        { title: 'Rate', dataIndex: 'rate' },
        { 
            title: 'Return Qty', 
            render: (text, record) => (
                <InputNumber min={0} max={record.sold_qty} value={record.return_qty} onChange={(val) => handleQtyChange(val, record)} />
            )
        },
        { 
            title: 'Total', 
            render: (text, record) => (record.return_qty * record.rate).toFixed(2)
        }
    ];

    return (
        <div style={{ padding: '20px' }}>
            <Card title="Sales Return (Credit Note)">
                <Row gutter={16} align="middle">
                    <Col span={6}>
                        <Input placeholder="Bill ID / Invoice / Name" value={billNo} onChange={(e) => setBillNo(e.target.value)} />
                    </Col>
                    <Col span={4}>
                        <Button type="primary" icon={<SearchOutlined />} onClick={handleSearchBill} loading={loading}>Search Bill</Button>
                    </Col>
                    <Col span={6}>
                        <DatePicker style={{ width: '100%' }} value={returnDate} onChange={(date) => setReturnDate(date)} />
                    </Col>
                </Row>

                {billData.length > 0 && (
                    <div style={{ marginTop: '20px' }}>
                        <Table dataSource={billData} columns={columns} pagination={false} rowKey="stock_id" />
                        <Input.TextArea style={{ marginTop: 20 }} placeholder="Remarks" value={remarks} onChange={(e) => setRemarks(e.target.value)} />
                        <div style={{ marginTop: '20px', textAlign: 'right' }}>
                            <Button type="primary" size="large" onClick={handleSubmitReturn}>Confirm Return</Button>
                        </div>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default SalesReturn;