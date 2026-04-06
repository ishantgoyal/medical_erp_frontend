import React, { useState, useRef } from 'react';
import { Form, Input, Select, Button, DatePicker, InputNumber, Row, Col } from 'antd';
import { PlusOutlined, PrinterOutlined } from '@ant-design/icons';
import { SuccessToast, ErrorToast } from "../../widgets/AppToast";
import dayjs from 'dayjs';
import { ADD_SALES_API, SEARCH_STOCK_API } from '../../apis/apis';
import SalesItemTable from '../sales/listTableSales';

const { Option } = Select;

const AddSalesScreen = () => {
    const [form] = Form.useForm();
    const [items, setItems] = useState([]); 
    const [totalAmount, setTotalAmount] = useState(0); 
    const [loader, setLoader] = useState(false);
    const [stockList, setStockList] = useState([]); 
    const [selectedProductStock, setSelectedProductStock] = useState(0);

    const patientRef = useRef(null);
    const doctorRef = useRef(null);
    const medNameRef = useRef(null);
    const qtyRef = useRef(null);
    const rateRef = useRef(null);
    const gstRef = useRef(null);

    const handleSearch = async (value) => {
        if (value.length > 1) {
            try {
                const res = await SEARCH_STOCK_API(value);
                if (res.data.status) setStockList(res.data.data);
            } catch (err) { console.error(err); }
        }
    };

    const handleProductSelect = (value, option) => {
        const selectedItem = option.item;
        if (selectedItem) {
            setSelectedProductStock(selectedItem.current_qty || 0);

            const dbGst = selectedItem.gst_percent || selectedItem.gst || selectedItem.tax || 0;
            form.setFieldsValue({
                product_id: selectedItem.product_id, // 👈 New Change: product_id set kiya
                medicine_name: selectedItem.medicine_name,
                batch_no: selectedItem.batch_no,
                expiry: selectedItem.expiry_date ? dayjs(selectedItem.expiry_date).format('MM/YY') : '',
                db_expiry: selectedItem.expiry_date, 
                mrp: selectedItem.mrp,
                gst: dbGst,
                hsn: selectedItem.hsn,
                product_type: selectedItem.product_type,
                pack: selectedItem.pack,
                rate: selectedItem.mrp, 
            });
            setTimeout(() => qtyRef.current.focus(), 100);
        }
    };

    const handleAddItem = async () => {
        try {
            const values = await form.validateFields(['medicine_name', 'qty', 'rate', 'gst', 'batch_no']);
            const qty = parseFloat(values.qty || 0);

            if (qty > selectedProductStock) {
                return ErrorToast("Stock Alert", `Insufficient stock! Available: ${selectedProductStock}`);
            }

            const rate = parseFloat(values.rate || 0); 
            const gstPer = parseFloat(values.gst || 0);
            const mrp = form.getFieldValue('mrp'); 
            
            const totalVal = qty * rate; 
            const taxableValue = totalVal / (1 + (gstPer / 100)); 
            const totalTaxAmt = totalVal - taxableValue; 
            const halfGstAmt = totalTaxAmt / 2;

            const newItem = {
                key: Date.now(),
                product_id: form.getFieldValue('product_id'), // 👈 New Change: ID include ki
                medicine_name: values.medicine_name,
                batch_no: values.batch_no,
                expiry: form.getFieldValue('expiry'),
                db_expiry: form.getFieldValue('db_expiry'),
                hsn: form.getFieldValue('hsn'),
                product_type: form.getFieldValue('product_type'),
                pack: form.getFieldValue('pack'),
                qty: qty,
                mrp: mrp, 
                rate: rate.toFixed(2),
                gst: gstPer,
                cgst_percent: (gstPer / 2).toFixed(1),
                sgst_percent: (gstPer / 2).toFixed(1),
                cgst_amount: halfGstAmt.toFixed(2),
                sgst_amount: halfGstAmt.toFixed(2),
                tax_amount: totalTaxAmt.toFixed(2),
                display_total: totalVal.toFixed(2),
            };

            const updated = [...items, newItem];
            setItems(updated);
            setTotalAmount(updated.reduce((acc, curr) => acc + parseFloat(curr.display_total), 0).toFixed(2));

            form.setFieldsValue({
                product_id: null, medicine_name: null, batch_no: '', expiry: '', qty: '', rate: '', gst: 0, 
                mrp: '', hsn: '', product_type: '', pack: ''
            });
            setSelectedProductStock(0); 
            medNameRef.current.focus();
        } catch (err) { ErrorToast("Error", "Required fields missing!"); }
    };

    const handleSave = async () => {
        try {
            const header = await form.validateFields(['patient_name', 'bill_date']);
            if (items.length === 0) return ErrorToast("Error", "Cart Empty");
            setLoader(true);

            const formData = new FormData();
            formData.append('patient_name', header.patient_name);
            formData.append('doctor_name', form.getFieldValue('doctor_name') || '');
            formData.append('patient_mobile', form.getFieldValue('patient_mobile') || '');
            formData.append('bill_date', header.bill_date.format('YYYY-MM-DD'));
            formData.append('total_amount', totalAmount);
            formData.append('items', JSON.stringify(items)); 

            const res = await ADD_SALES_API(formData);
            if (res.data?.status) {
                SuccessToast("Success", "Saved!");
                setItems([]); setTotalAmount(0); form.resetFields();
                form.setFieldsValue({ bill_date: dayjs() });
            }
        } catch (err) { console.error(err); } finally { setLoader(false); }
    };

    const styles = {
        mainContainer: { background: '#f0f2f5', minHeight: '100vh', padding: '15px' },
        headerBar: { background: '#d9f7be', padding: '15px', border: '1px solid #b7eb8f', borderRadius: '4px', marginBottom: '10px' },
        label: { fontWeight: 'bold', fontSize: '11px', color: '#135200', display: 'block', marginBottom: '3px' },
        inputRow: { background: 'white', padding: '15px', border: '1px solid #d9d9d9', borderRadius: '4px', marginBottom: '10px' },
        footerBar: { background: '#001529', padding: '15px 25px', color: 'white', marginTop: '10px', borderRadius: '4px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
    };

    return (
        <div style={styles.mainContainer}>
            <Form form={form} layout="vertical" initialValues={{ bill_date: dayjs() }}>
                <Form.Item name="product_id" hidden><Input /></Form.Item> { /* 👈 product_id field added */ }
                <Form.Item name="hsn" hidden><Input /></Form.Item>
                <Form.Item name="db_expiry" hidden><Input /></Form.Item>
                <Form.Item name="mrp" hidden><Input /></Form.Item>
                <Form.Item name="product_type" hidden><Input /></Form.Item>
                <Form.Item name="pack" hidden><Input /></Form.Item>

                <div style={styles.headerBar}>
                    <Row gutter={16}>
                        <Col span={8}>
                            <span style={styles.label}>Patient Name *</span>
                            <Form.Item name="patient_name" rules={[{required: true}]} noStyle><Input ref={patientRef} size="small" /></Form.Item>
                        </Col>
                        <Col span={8}>
                            <span style={styles.label}>Doctor Name</span>
                            <Form.Item name="doctor_name" noStyle><Input ref={doctorRef} size="small" /></Form.Item>
                        </Col>
                        <Col span={4}>
                            <span style={styles.label}>Bill Date</span>
                            <Form.Item name="bill_date" noStyle><DatePicker format="DD/MM/YYYY" size="small" style={{width:'100%'}} /></Form.Item>
                        </Col>
                    </Row>
                </div>

                <div style={styles.inputRow}>
                    <Row gutter={8} align="bottom">
                        <Col flex="auto">
                            <span style={styles.label}>Search Product</span>
                            <Form.Item name="medicine_name" rules={[{required: true}]} noStyle>
                                <Select
                                    ref={medNameRef}
                                    showSearch
                                    size="small"
                                    onSearch={handleSearch}
                                    onChange={handleProductSelect}
                                    filterOption={false}
                                    style={{ width: '100%' }}
                                    dropdownStyle={{ minWidth: '350px' }}
                                >
                                    {stockList.map(item => (
                                        <Option key={item.id} value={item.medicine_name} item={item}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                <span>{item.medicine_name} ({item.batch_no})</span>
                                                <span style={{ color: item.current_qty < 10 ? 'red' : 'green' }}>
                                                    Qty: {item.current_qty}
                                                </span>
                                            </div>
                                        </Option>
                                    ))}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={3}><span style={styles.label}>Batch</span><Form.Item name="batch_no" noStyle><Input size="small" readOnly style={{background:'#f5f5f5'}} /></Form.Item></Col>
                        <Col span={2}><span style={styles.label}>Exp</span><Form.Item name="expiry" noStyle><Input size="small" readOnly style={{background:'#f5f5f5'}} /></Form.Item></Col>
                        <Col span={2}><span style={styles.label}>Qty</span><Form.Item name="qty" rules={[{required: true}]} noStyle><InputNumber ref={qtyRef} size="small" min={1} style={{width:'100%'}} /></Form.Item></Col>
                        <Col span={3}><span style={styles.label}>S.Rate (Inc)</span><Form.Item name="rate" rules={[{required: true}]} noStyle><InputNumber ref={rateRef} size="small" style={{width:'100%'}} /></Form.Item></Col>
                        <Col span={2}><span style={styles.label}>GST%</span><Form.Item name="gst" noStyle><InputNumber ref={gstRef} size="small" style={{width:'100%'}} /></Form.Item></Col>
                        <Col span={1}><Button type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddItem} block /></Col>
                    </Row>
                </div>

                <SalesItemTable items={items} onDelete={(key) => {
                    const filtered = items.filter(i => i.key !== key);
                    setItems(filtered);
                    setTotalAmount(filtered.reduce((acc, curr) => acc + parseFloat(curr.display_total), 0).toFixed(2));
                }} />

                <div style={styles.footerBar}>
                    <div style={{fontSize:'26px', fontWeight: 'bold'}}>NET TOTAL: ₹ {totalAmount}</div>
                    <Button type="primary" size="large" icon={<PrinterOutlined />} loading={loader} onClick={handleSave} style={{background: '#52c41a', borderColor: '#52c41a'}}>SAVE & PRINT</Button>
                </div>
            </Form>
        </div>
    );
};

export default AddSalesScreen;