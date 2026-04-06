import React, { useEffect, useState, useRef } from 'react';
import { Form, Input, Select, Button, DatePicker, Row, Col, Table, InputNumber, notification, Card } from 'antd';
import { SaveOutlined, ArrowLeftOutlined, PlusOutlined, DeleteOutlined } from '@ant-design/icons';
import { useNavigate, useParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { GET_PURCHASE_BY_ID_API, UPDATE_API } from '../../apis/apis'; 
import MedicalLoader from "../../widgets/loader";

const { Option } = Select;

const EditPurchaseScreen = () => {
    const [form] = Form.useForm();
    const navigate = useNavigate();
    const { id } = useParams(); 
    const [items, setItems] = useState([]);
    const [loader, setLoader] = useState(true);
    const inputRefs = useRef({});

useEffect(() => {
    const fetchPurchaseDetails = async () => {
        try {
            const decryptedId = atob(id); 
            const res = await GET_PURCHASE_BY_ID_API(decryptedId);
            
            if (res?.data?.status) {
                const purchaseData = res.data.data;
                
                form.setFieldsValue({
                    supplier_id: purchaseData.supplier_id,
                    supplier_name: purchaseData.supplier_name,
                    invoice_no: purchaseData.invoice_no,
                    purchase_date: dayjs(purchaseData.purchase_date), 
                });

                const formattedItems = (purchaseData.items || []).map((item, index) => {
                    let finalExpiry = "";
                    
                    if (item.expiry_date) {
                        // Agar DB se "05/28" aa raha hai toh direct dikhao
                        if (item.expiry_date.includes('/')) {
                            finalExpiry = item.expiry_date;
                        } else {
                            // Agar DB se "2028-05-01" aa raha hai toh format karo
                            finalExpiry = dayjs(item.expiry_date).format('MM/YY');
                        }
                    }

                    return {
                        ...item,
                        key: item.id || `old_${index}`,
                        expiry_date: finalExpiry, // <--- Corrected
                        conv: item.conv || 1
                    };
                });
                setItems(formattedItems);
            }
        } catch (err) {
            notification.error({ message: "Bill Details load nahi ho payi!" });
        } finally { setLoader(false); }
    };
    if(id) fetchPurchaseDetails();
}, [id, form]);

    const handleKeyDown = (e, rowIndex, colIndex) => {
        if (e.key === 'Enter') {
            e.preventDefault();
            const nextField = inputRefs.current[`${rowIndex}-${colIndex + 1}`];
            if (nextField) {
                nextField.focus();
            } else {
                const nextRowFirstField = inputRefs.current[`${rowIndex + 1}-0`];
                if (nextRowFirstField) {
                    nextRowFirstField.focus();
                } else {
                    addNewRow();
                }
            }
        }
    };

    const handleExpiryInput = (index, value) => {
        let val = value.replace(/\D/g, ''); 
        if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
        handleTableEdit(index, 'expiry_date', val);
    };

    const handleTableEdit = (index, field, value) => {
        const newItems = [...items];
        newItems[index][field] = value;
        
        const qty = parseFloat(newItems[index].quantity || 0);
        const rate = parseFloat(newItems[index].purchase_rate || 0);
        const discPer = parseFloat(newItems[index].discount_percent || 0);
        const gstPer = parseFloat(newItems[index].gst_percent || 0);

        const gross = qty * rate;
        const discAmt = (gross * discPer) / 100;
        const taxable = gross - discAmt;
        const gstAmt = (taxable * gstPer) / 100;
        
        newItems[index].net_amount = (taxable + gstAmt).toFixed(2);
        setItems(newItems);
    };

    const addNewRow = () => {
        const nextIndex = items.length;
        const newItem = {
            key: `new_${Date.now()}`,
            medicine_name: '', product_type: 'Tab', pack: '', hsn: '', 
            conv: 1, // Default 1 for new row
            batch_no: '', expiry_date: '', quantity: 1, mrp: 0, 
            purchase_rate: 0, discount_percent: 0, gst_percent: 12, net_amount: '0.00'
        };
        setItems([...items, newItem]);
        
        setTimeout(() => {
            inputRefs.current[`${nextIndex}-0`]?.focus();
        }, 100);
    };

    const columns = [
        { title: 'Product', dataIndex: 'medicine_name', width: 180, render: (text, record, index) => (
            <Input ref={el => inputRefs.current[`${index}-0`] = el} size="small" value={text} onChange={(e) => handleTableEdit(index, 'medicine_name', e.target.value)} onKeyDown={(e) => handleKeyDown(e, index, 0)} />
        )},
        { title: 'Type', dataIndex: 'product_type', width: 80, render: (text, record, index) => (
            <Select ref={el => inputRefs.current[`${index}-1`] = el} size="small" value={text} style={{width:'100%'}} onChange={(val) => handleTableEdit(index, 'product_type', val)} onInputKeyDown={(e) => e.key === 'Enter' && handleKeyDown(e, index, 1)}>
                <Option value="Tab">Tab</Option><Option value="Syp">Syp</Option><Option value="Inj">Inj</Option><Option value="Cap">Cap</Option>
            </Select>
        )},
        { title: 'Pack', dataIndex: 'pack', width: 70, render: (text, record, index) => (
            <Input ref={el => inputRefs.current[`${index}-2`] = el} size="small" value={text} onChange={(e) => handleTableEdit(index, 'pack', e.target.value)} onKeyDown={(e) => handleKeyDown(e, index, 2)} />
        )},
        { title: 'HSN', dataIndex: 'hsn', width: 80, render: (text, record, index) => (
            <Input ref={el => inputRefs.current[`${index}-3`] = el} size="small" value={text} onChange={(e) => handleTableEdit(index, 'hsn', e.target.value)} onKeyDown={(e) => handleKeyDown(e, index, 3)} />
        )},
        { title: 'Conv', dataIndex: 'conv', width: 60, render: (text, record, index) => (
            <InputNumber 
                ref={el => inputRefs.current[`${index}-4`] = el} 
                size="small" 
                value={items[index]?.conv} // Explicit state binding
                min={1}
                onChange={(val) => handleTableEdit(index, 'conv', val)} 
                onKeyDown={(e) => handleKeyDown(e, index, 4)} 
            />
        )},
        { title: 'Batch', dataIndex: 'batch_no', width: 100, render: (text, record, index) => (
            <Input ref={el => inputRefs.current[`${index}-5`] = el} size="small" value={text} style={{textTransform:'uppercase'}} onChange={(e) => handleTableEdit(index, 'batch_no', e.target.value)} onKeyDown={(e) => handleKeyDown(e, index, 5)} />
        )},
        { title: 'Exp', dataIndex: 'expiry_date', width: 80, render: (text, record, index) => (
            <Input ref={el => inputRefs.current[`${index}-6`] = el} size="small" placeholder="MM/YY" maxLength={5} value={text} onChange={(e) => handleExpiryInput(index, e.target.value)} onKeyDown={(e) => handleKeyDown(e, index, 6)} />
        )},
        { title: 'Qty', dataIndex: 'quantity', width: 70, render: (text, record, index) => (
            <InputNumber ref={el => inputRefs.current[`${index}-7`] = el} size="small" min={1} value={text} onChange={(val) => handleTableEdit(index, 'quantity', val)} onKeyDown={(e) => handleKeyDown(e, index, 7)} />
        )},
        { title: 'MRP', dataIndex: 'mrp', width: 80, render: (text, record, index) => (
            <InputNumber ref={el => inputRefs.current[`${index}-8`] = el} size="small" value={text} onChange={(val) => handleTableEdit(index, 'mrp', val)} onKeyDown={(e) => handleKeyDown(e, index, 8)} />
        )},
        { title: 'Rate', dataIndex: 'purchase_rate', width: 80, render: (text, record, index) => (
            <InputNumber ref={el => inputRefs.current[`${index}-9`] = el} size="small" value={text} onChange={(val) => handleTableEdit(index, 'purchase_rate', val)} onKeyDown={(e) => handleKeyDown(e, index, 9)} />
        )},
        { title: 'Dis%', dataIndex: 'discount_percent', width: 60, render: (text, record, index) => (
            <InputNumber ref={el => inputRefs.current[`${index}-10`] = el} size="small" value={text} onChange={(val) => handleTableEdit(index, 'discount_percent', val)} onKeyDown={(e) => handleKeyDown(e, index, 10)} />
        )},
        { title: 'GST', dataIndex: 'gst_percent', width: 70, render: (text, record, index) => (
            <Select ref={el => inputRefs.current[`${index}-11`] = el} size="small" value={text} style={{width:'100%'}} onChange={(val) => handleTableEdit(index, 'gst_percent', val)} onInputKeyDown={(e) => e.key === 'Enter' && handleKeyDown(e, index, 11)}>
                <Option value={5}>5</Option><Option value={12}>12</Option><Option value={18}>18</Option>
            </Select>
        )},
        { title: 'Total', dataIndex: 'net_amount', width: 90, render: (text) => <b>{text}</b> },
        { title: '', width: 40, render: (_, __, index) => <Button type="text" danger icon={<DeleteOutlined />} onClick={() => setItems(items.filter((_, i) => i !== index))} /> }
    ];

    const onFinish = async (values) => {
        setLoader(true);
        try {
            const payload = {
                supplier_id: form.getFieldValue('supplier_id'),
                invoice_no: values.invoice_no,
                purchase_date: values.purchase_date.format('YYYY-MM-DD'),
                items: items 
            };
            const res = await UPDATE_API(atob(id), payload);
            if (res?.data?.status) {
                notification.success({ message: "Bill & Stock Updated Successfully!" });
                navigate("/purchase-list");
            }
        } catch (err) { 
            notification.error({ message: "Update fail ho gaya!" }); 
        } finally { setLoader(false); }
    };

    if (loader) return <MedicalLoader />;

    return (
        <div style={{ padding: '10px', background: '#f5f5f5', minHeight: '100vh' }}>
            <Card 
                size="small"
                title={<span><ArrowLeftOutlined onClick={() => navigate("/purchase-list")} style={{marginRight: 10, cursor: 'pointer'}} /> Edit Purchase Bill</span>}
                extra={
                    <div style={{display:'flex', gap: '10px'}}>
                        <Button type="dashed" size="small" icon={<PlusOutlined />} onClick={addNewRow}>Add New Row</Button>
                        <Button type="primary" size="small" icon={<SaveOutlined />} onClick={() => form.submit()}>UPDATE (F10)</Button>
                    </div>
                }
            >
                <Form form={form} layout="vertical" onFinish={onFinish}>
                    <Row gutter={10} style={{ background: '#e6f7ff', padding: '10px', borderRadius: '4px', marginBottom: '10px' }}>
                        <Col span={8}><Form.Item name="supplier_name" label="Supplier" style={{marginBottom:0}}><Input  /></Form.Item></Col>
                        <Col span={8}><Form.Item name="invoice_no" label="Invoice No" style={{marginBottom:0}}><Input /></Form.Item></Col>
                        <Col span={8}><Form.Item name="purchase_date" label="Date" style={{marginBottom:0}}><DatePicker format="DD-MM-YYYY" style={{width:'100%'}} /></Form.Item></Col>
                    </Row>
                    <Table 
                        dataSource={items} 
                        columns={columns} 
                        pagination={false} 
                        rowKey="key" 
                        bordered 
                        size="small"
                        scroll={{ x: 1300 }}
                        footer={() => (
                            <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: '16px' }}>
                                GRAND TOTAL: <span style={{color:'#1890ff'}}>₹ {items.reduce((acc, curr) => acc + parseFloat(curr.net_amount || 0), 0).toFixed(2)}</span>
                            </div>
                        )}
                    />
                </Form>
            </Card>
        </div>
    );
};

export default EditPurchaseScreen;