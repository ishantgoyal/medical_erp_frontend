import React, { useEffect, useState, useRef } from 'react';
import { Form, Input, Select, Button, DatePicker, Row, Col, Table, InputNumber, notification, Card } from 'antd';
import { SaveOutlined, ArrowLeftOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import {  UPDATE_SALE_API, SALES_GET_DETAILS } from '../../apis/apis'; 
import MedicalLoader from "../../widgets/loader";


const EditSales = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { id } = useParams(); 
    const [items, setItems] = useState([]);
    const [loader, setLoader] = useState(true);
    const inputRefs = useRef({});

    useEffect(() => {
        const fetchSalesDetails = async () => {
            try {
                const decryptedId = atob(id); 
                const res = await SALES_GET_DETAILS(decryptedId);
                
                if (res?.data?.status) {
                    const { header, items: billItems } = res.data;
                    
                    form.setFieldsValue({
                        patient_name: header.patient_name,
                        patient_mobile: header.patient_mobile,
                        doctor_name: header.doctor_name,
                        bill_date: dayjs(header.bill_date), 
                    });

                    const formattedItems = (billItems || []).map((item, index) => ({
                        ...item,
                        key: item.id || `old_${index}`,
                        expiry_date: item.expiry_date ? dayjs(item.expiry_date).format('MM/YY') : '',
                        gst: item.gst_percent,
                        qty: item.quantity,
                        rate: item.rate,
                        display_total: item.net_amount
                    }));
                    setItems(formattedItems);
                }
            } catch (err) {
                notification.error({ message: "Bill load nahi ho paya!" });
            } finally { setLoader(false); }
        };
        if(id) fetchSalesDetails();
    }, [id, form]);

    const handleTableEdit = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        
        const qty = parseFloat(newItems[index].qty || 0);
        const rate = parseFloat(newItems[index].rate || 0); 
        newItems[index].display_total = (qty * rate).toFixed(2);
        setItems(newItems);
    };

    const handleKeyDown = (e, rowIndex, colIndex) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const nextField = inputRefs.current[`${rowIndex}-${colIndex + 1}`];
            if (nextField) {
                nextField.focus();
            } else {
                addNewRow();
            }
        }
    };

    const addNewRow = () => {
        const nextIndex = items.length;
        const newItem = {
            key: `new_${Date.now()}`,
            medicine_name: '', batch_no: '', expiry_date: '', 
            qty: 1, mrp: 0, rate: 0, gst: 12, display_total: '0.00'
        };
        setItems([...items, newItem]);
        setTimeout(() => inputRefs.current[`${nextIndex}-0`]?.focus(), 100);
    };


    const columns = [
        { title: 'Medicine Name', dataIndex: 'medicine_name', width: 200, render: (text, record, index) => (
            <Input ref={el => inputRefs.current[`${index}-0`] = el} size="small" value={text} onChange={(e) => handleTableEdit(index, 'medicine_name', e.target.value)} onKeyDown={(e) => handleKeyDown(e, index, 0)} />
        )},
        { title: 'Batch', dataIndex: 'batch_no', width: 100, render: (text, record, index) => (
            <Input ref={el => inputRefs.current[`${index}-1`] = el} size="small" value={text} onChange={(e) => handleTableEdit(index, 'batch_no', e.target.value)} onKeyDown={(e) => handleKeyDown(e, index, 1)} />
        )},
        { title: 'Exp', dataIndex: 'expiry_date', width: 80, render: (text, record, index) => (
            <Input ref={el => inputRefs.current[`${index}-2`] = el} size="small" value={text} placeholder="MM/YY" onChange={(e) => handleTableEdit(index, 'expiry_date', e.target.value)} onKeyDown={(e) => handleKeyDown(e, index, 2)} />
        )},
        { title: 'Qty', dataIndex: 'qty', width: 80, render: (text, record, index) => (
            <InputNumber ref={el => inputRefs.current[`${index}-3`] = el} size="small" min={1} value={text} onChange={(val) => handleTableEdit(index, 'qty', val)} onKeyDown={(e) => handleKeyDown(e, index, 3)} />
        )},
        { title: 'MRP', dataIndex: 'mrp', width: 90, render: (text, record, index) => (
            <InputNumber ref={el => inputRefs.current[`${index}-4`] = el} size="small" value={text} onChange={(val) => handleTableEdit(index, 'mrp', val)} onKeyDown={(e) => handleKeyDown(e, index, 4)} />
        )},
        { title: 'S.Rate', dataIndex: 'rate', width: 90, render: (text, record, index) => (
            <InputNumber ref={el => inputRefs.current[`${index}-5`] = el} size="small" value={text} onChange={(val) => handleTableEdit(index, 'rate', val)} onKeyDown={(e) => handleKeyDown(e, index, 5)} />
        )},
        { title: 'GST%', dataIndex: 'gst', width: 80, render: (text, record, index) => (
            <InputNumber ref={el => inputRefs.current[`${index}-6`] = el} size="small" value={text} onChange={(val) => handleTableEdit(index, 'gst', val)} onKeyDown={(e) => handleKeyDown(e, index, 6)} />
        )},
        { title: 'Total', dataIndex: 'display_total', width: 100, render: (text) => <b>₹{text}</b> },
        { title: '', width: 50, render: (_, __, index) => <Button type="text" danger icon={<DeleteOutlined />} onClick={() => setItems(items.filter((_, i) => i !== index))} /> }
    ];

    // --- STEP 4: Submit / Update API Call ---
    const onFinish = async (values) => {
        setLoader(true);
        try {
            const payload = {
                patient_name: values.patient_name,
                patient_mobile: values.patient_mobile,
                doctor_name: values.doctor_name,
                bill_date: values.bill_date.format('YYYY-MM-DD'),
                items: items.map(item => ({
                    ...item,
                    expiry: item.expiry_date 
                }))
            };

            const res = await UPDATE_SALE_API(atob(id), payload);
            if (res?.data?.status) {
                notification.success({ message: "Sale Bill Updated Successfully!" });
                navigate("/sales-list");
            }
        } catch (err) { 
            notification.error({ message: err.response?.data?.message || "Update fail ho gaya!" }); 
        } finally { setLoader(false); }
    };

    if (loader) return <MedicalLoader />;

    return (
        <div style={{ padding: '15px', background: '#f5f5f5', minHeight: '100vh' }}>
            <Card 
                size="small"
                title={<span><ArrowLeftOutlined onClick={() => navigate("/sale-list")} style={{marginRight: 10, cursor: 'pointer'}} /> Update Sales Bill</span>}
                extra={
                    <div style={{display:'flex', gap: '10px'}}>
                        <Button type="dashed" size="small" icon={<PlusOutlined />} onClick={addNewRow}>Add Item</Button>
                        <Button type="primary" size="small" icon={<SaveOutlined />} onClick={() => form.submit()} style={{background: '#faad14', borderColor: '#faad14'}}>UPDATE BILL</Button>
                    </div>
                }
            >
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Row gutter={10} style={{ background: '#f6ffed', padding: '15px', borderRadius: '4px', marginBottom: '15px', border: '1px solid #b7eb8f' }}>
                        <Col span={6}><Form.Item name="patient_name" label="Patient Name" rules={[{required: true}]}><Input size="small" /></Form.Item></Col>
                        <Col span={6}><Form.Item name="doctor_name" label="Doctor Name"><Input size="small" /></Form.Item></Col>
                        <Col span={6}><Form.Item name="bill_date" label="Date"><DatePicker format="DD-MM-YYYY" style={{width:'100%'}} size="small" /></Form.Item></Col>
                    </Row>
                    
                    <Table 
                        dataSource={items} 
                        columns={columns} 
                        pagination={false} 
                        rowKey="key" 
                        bordered 
                        size="small"
                        scroll={{ x: 1000 }}
                        footer={() => (
                            <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '18px' }}>
                                NET TOTAL: <span style={{color:'#52c41a'}}>₹ {items.reduce((acc, curr) => acc + parseFloat(curr.display_total || 0), 0).toFixed(2)}</span>
                            </div>
                        )}
                    />
                </Form>
            </Card>
        </div>
    );
};

export default EditSales;





