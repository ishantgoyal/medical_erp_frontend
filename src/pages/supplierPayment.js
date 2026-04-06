import React, { useState, useRef, useEffect } from 'react';
import { Form, Select, Button, DatePicker, InputNumber, Row, Col, Input, Card } from 'antd'; 
import { SaveOutlined, ReloadOutlined } from '@ant-design/icons';
import { SuccessToast, ErrorToast } from "../widgets/AppToast";
import dayjs from 'dayjs';
import { ADD_SUPPLIER_PAYMENT_API, GET_SUPPLIERS_API } from '../apis/apis';

const { Option } = Select;
const { TextArea } = Input;

const AddSupplierPaymentScreen = () => {
    const [form] = Form.useForm();
    const [supplierList, setSupplierList] = useState([]);
    const [currentBalance, setCurrentBalance] = useState(null);
    const [loader, setLoader] = useState(false);

    const supplierRef = useRef(null);
    const amountRef = useRef(null);
    const modeRef = useRef(null);
    const remarksRef = useRef(null);

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            const response = await GET_SUPPLIERS_API();
            if (response?.data?.status === true) {
                setSupplierList(response.data.data);
            }
        } catch (error) {
            console.error("Supplier Fetch Error:", error);
        }
    };

    const handleSupplierChange = (value) => {
        const selectedSup = supplierList.find(s => s.id === value);
        if (selectedSup) {
            setCurrentBalance(selectedSup.balance);
        }
        setTimeout(() => amountRef.current?.focus(), 100);
    };

    const handleSave = async () => {
        try {
            const values = await form.validateFields();
            const enteringAmount = parseFloat(values.amount);

            // --- FIXED: Professional English Warning & Restriction ---
            if (currentBalance !== null && enteringAmount > currentBalance) {
                ErrorToast(
                    "Payment Limit Exceeded", 
                    `The amount ₹${enteringAmount} exceeds the due balance of ₹${currentBalance}. Please correct the amount.`
                );
                return; // Save process yahan stop ho jayega
            }

            // Agar balance sahi hai toh direct save hoga
            processSave(values);

        } catch (error) {
            console.log("Validation Error Details:", error);
            ErrorToast("Validation", "Please fill required fields!");
        }
    };

    const processSave = async (values) => {
        try {
            setLoader(true);
            const payload = {
                supplier_id: values.supplier_id,
                payment_date: values.payment_date 
                    ? values.payment_date.format('YYYY-MM-DD') 
                    : dayjs().format('YYYY-MM-DD'),
                payment_mode: values.payment_mode,
                amount: parseFloat(values.amount),
                remarks: values.remarks || ''
            };

            const res = await ADD_SUPPLIER_PAYMENT_API(payload);

            if (res.data && res.data.status) {
                SuccessToast("Saved", "Payment Entry Saved Successfully!");
                form.resetFields();
                setCurrentBalance(null);
                fetchSuppliers(); 
                supplierRef.current?.focus();
            } else {
                ErrorToast("Error", res.data?.message || "Failed to save");
            }
        } catch (error) {
            ErrorToast("Server Error", "Something went wrong!");
        } finally {
            setLoader(false);
        }
    };

    const styles = {
        container: { background: '#f0f2f5', minHeight: '90vh', padding: '20px', display: 'flex', justifyContent: 'center' },
        card: { width: '100%', maxWidth: '600px', borderRadius: '8px', overflow: 'hidden' },
        header: { background: '#001529', color: 'white', padding: '15px', textAlign: 'center', fontSize: '18px', fontWeight: 'bold' },
        label: { fontWeight: 'bold', fontSize: '12px', color: '#555', marginBottom: '5px', display: 'block' }
    };

    return (
        <div style={styles.container}>
            <Card style={styles.card} bodyStyle={{ padding: 0 }}>
                <div style={styles.header}>SUPPLIER PAYMENT ENTRY</div>
                <div style={{ padding: '20px' }}>
                    <Form form={form} layout="vertical" initialValues={{ payment_date: dayjs(), payment_mode: 'Cash' }}>
                        <Row gutter={[16, 0]}>
                            <Col span={24}>
                                <span style={styles.label}>SELECT SUPPLIER *</span>
                                <Form.Item name="supplier_id" rules={[{ required: true }]}>
                                    <Select
                                        ref={supplierRef}
                                        showSearch
                                        placeholder="Search Supplier..."
                                        optionLabelProp="label"
                                        size="large"
                                        onChange={handleSupplierChange}
                                        filterOption={(input, option) => 
                                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                        }
                                    >
                                        {supplierList.map((sup) => (
                                            <Option key={sup.id} value={sup.id} label={sup.name}>
                                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                                    <span>{sup.name}</span>
                                                    <span style={{ color: sup.balance > 0 ? 'red' : 'green' }}>₹{sup.balance}</span>
                                                </div>
                                            </Option>
                                        ))}
                                    </Select>
                                </Form.Item>

                                {currentBalance !== null && (
                                    <div style={{ background: '#fff1f0', border: '1px solid #ffa39e', padding: '8px', marginBottom: '15px', borderRadius: '4px', textAlign: 'center' }}>
                                        <b style={{ color: '#cf1322' }}>DUE BALANCE: ₹ {currentBalance}</b>
                                    </div>
                                )}
                            </Col>

                            <Col span={12}>
                                <span style={styles.label}>AMOUNT (₹) *</span>
                                <Form.Item name="amount" rules={[{ required: true }]}>
                                    <InputNumber 
                                        ref={amountRef} 
                                        size="large" 
                                        style={{ width: '100%' }} 
                                        min={1} 
                                        onKeyDown={(e) => e.key === 'Enter' && modeRef.current?.focus()}
                                    />
                                </Form.Item>
                            </Col>

                            <Col span={12}>
                                <span style={styles.label}>PAYMENT MODE</span>
                                <Form.Item name="payment_mode">
                                    <Select ref={modeRef} size="large">
                                        <Option value="Cash">Cash</Option>
                                        <Option value="UPI">UPI / Online</Option>
                                        <Option value="Cheque">Cheque</Option>
                                        <Option value="Bank Transfer">Bank Transfer</Option>
                                    </Select>
                                </Form.Item>
                            </Col>

                            <Col span={24}>
                                <span style={styles.label}>REMARKS</span>
                                <Form.Item name="remarks">
                                    <TextArea 
                                        ref={remarksRef} 
                                        rows={2} 
                                        placeholder="Note (e.g. Txn ID or Bill No)" 
                                    />
                                </Form.Item>
                            </Col>

                            <Col span={24}>
                                <Button 
                                    type="primary" 
                                    icon={<SaveOutlined />} 
                                    size="large" 
                                    block 
                                    loading={loader}
                                    onClick={handleSave}
                                    style={{ background: '#389e0d', borderColor: '#389e0d', height: '45px' }}
                                >
                                    SAVE PAYMENT
                                </Button>
                                <Button type="link" block icon={<ReloadOutlined />} onClick={() => {form.resetFields(); setCurrentBalance(null);}} style={{ marginTop: 10 }}>
                                    Reset Form
                                </Button>
                            </Col>
                        </Row>
                    </Form>
                </div>
            </Card>
        </div>
    );
};

export default AddSupplierPaymentScreen;