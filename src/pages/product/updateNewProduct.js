import React, { useRef, useState, useEffect } from 'react';
import { Form, Input, Button, Select, InputNumber, Spin, notification, Row, Col } from 'antd';
import { MedicineBoxOutlined, LoadingOutlined, SaveOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { useParams, useNavigate } from 'react-router-dom';
import { GET_PRODUCT_BY_ID_API, UPDATE_PRODUCT } from '../../apis/apis';

const { Option } = Select;

const UpdateProduct = () => {
    const { id } = useParams(); 
    const decodedId = atob(id); 
    const navigate = useNavigate();
    const [form] = Form.useForm();
    
    const [loader, setLoader] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);

    // REFS for Fast Entry
    const nameRef = useRef(null);
    const typeRef = useRef(null);
    const packRef = useRef(null);
    const hsnRef = useRef(null);
    const convRef = useRef(null);
    const mrpRef = useRef(null);
    const rateRef = useRef(null);
    const gstRef = useRef(null);
    const companyRef = useRef(null);
    const saveBtnRef = useRef(null);

    // --- Step 1: Fetch Old Data ---
    useEffect(() => {
        const fetchProductDetails = async () => {
            try {
                setPageLoading(true);
                const response = await GET_PRODUCT_BY_ID_API(decodedId);
                
                if (response?.data?.status) {
                    // Backend se jo data aaye use form fields me set kar do
                    form.setFieldsValue(response.data.data);
                } else {
                    notification.error({ message: "Error", description: "Product not found" });
                }
            } catch (error) {
                notification.error({ message: "Error", description: "Failed to load product data" });
            } finally {
                setPageLoading(false);
            }
        };
        fetchProductDetails();
    }, [decodedId, form]);

    const changeFocus = (e, nextRef) => {
        if (e && e.preventDefault) e.preventDefault();
        nextRef?.current?.focus();
    };

    // --- Step 2: Update with FormData ---
    const onFinish = async (values) => {
        setLoader(true);
        try {
            const formData = new FormData();
            
            // --- SYNCED WITH PURCHASE KEYS & NEW SCHEMA ---
            formData.append('medicine_name', values.medicine_name);
            formData.append('product_type', values.product_type); 
            formData.append('pack', values.pack || '');             // Sync: pack
            formData.append('hsn', values.hsn || '');               // Sync: hsn
            formData.append('conv', values.conv || 1);              // Sync: conv
            formData.append('mrp', values.mrp || 0);                // Sync: mrp
            formData.append('purchase_rate', values.purchase_rate || 0); // Sync: purchase_rate
            formData.append('gst_percent', values.gst_percent);      // Sync: gst_percent
            formData.append('discount_percent', values.discount_percent || 0); // Sync: discount_percent
            formData.append('company_name', values.company_name || '');
            formData.append('reorder_level', values.reorder_level || 0);
            formData.append('id', decodedId);

            const response = await UPDATE_PRODUCT(decodedId, formData);

            if (response.data.status) {
                notification.success({ 
                    message: 'Updated', 
                    description: 'Product Master updated successfully!' 
                });
                setTimeout(() => navigate('/product-list'), 1000);
            } else {
                notification.error({ message: 'Failed', description: response.data.message });
            }
        } catch (error) {
            notification.error({ message: 'Error', description: 'Update failed' });
        } finally {
            setLoader(false);
        }
    };

    if (pageLoading) {
        return (
            <div style={{ textAlign: 'center', marginTop: '100px' }}>
                <Spin indicator={<LoadingOutlined style={{ fontSize: 40 }} spin />} tip="Loading Product Data..." />
            </div>
        );
    }

    return (
        <div className="col" style={{ padding: '20px', background: '#fff', borderRadius: '8px' }}>
            <Form form={form} layout="vertical" onFinish={onFinish}>
                <div className="theme-content-head" style={{ marginBottom: '20px', display: 'flex', justifyContent: 'space-between' }}>
                    <h3><MedicineBoxOutlined /> Update Medicine Master</h3>
                    <Button onClick={() => navigate('/product-list')} icon={<ArrowLeftOutlined />}>Back to List</Button>
                </div>

                <Row gutter={15}>
                    <Col span={12}>
                        <Form.Item name="medicine_name" label="Medicine Name" rules={[{ required: true }]}>
                            <Input ref={nameRef} placeholder="e.g. Dolo 650" onPressEnter={(e) => changeFocus(e, typeRef)} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="product_type" label="Type">
                            <Select ref={typeRef} style={{ width: '100%' }} onChange={() => packRef.current.focus()}>
                                <Option value="Tab">Tablet</Option>
                                <Option value="Syp">Syrup</Option>
                                <Option value="Inj">Injection</Option>
                                <Option value="Cap">Capsule</Option>
                                <Option value="Ointment">Ointment</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="pack" label="Pack">
                            <Input ref={packRef} placeholder="e.g. 1*10" onPressEnter={(e) => changeFocus(e, hsnRef)} />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={15}>
                    <Col span={6}>
                        <Form.Item name="hsn" label="HSN Code">
                            <Input ref={hsnRef} placeholder="3004" onPressEnter={(e) => changeFocus(e, convRef)} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="conv" label="Conversion">
                            <InputNumber ref={convRef} style={{ width: '100%' }} min={1} onPressEnter={(e) => changeFocus(e, mrpRef)} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="mrp" label="MRP">
                            <InputNumber ref={mrpRef} style={{ width: '100%' }} min={0} onPressEnter={(e) => changeFocus(e, rateRef)} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="purchase_rate" label="Purchase Rate">
                            <InputNumber ref={rateRef} style={{ width: '100%' }} min={0} onPressEnter={(e) => changeFocus(e, gstRef)} />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={15}>
                    <Col span={6}>
                        <Form.Item name="gst_percent" label="GST (%)">
                            <Select ref={gstRef} style={{ width: '100%' }} onChange={() => companyRef.current.focus()}>
                                <Option value={0}>0%</Option>
                                <Option value={5}>5%</Option>
                                <Option value={12}>12%</Option>
                                <Option value={18}>18%</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="discount_percent" label="Default Disc%">
                            <InputNumber style={{ width: '100%' }} min={0} max={100} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="reorder_level" label="Low Stock Warning">
                            <InputNumber style={{ width: '100%' }} min={0} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="company_name" label="Company Name">
                            <Input ref={companyRef} placeholder="Company" onPressEnter={() => saveBtnRef.current.click()} />
                        </Form.Item>
                    </Col>
                </Row>

                <div style={{ marginTop: '20px', display: 'flex', gap: '10px' }}>
                    <Button 
                        ref={saveBtnRef} 
                        type="primary" 
                        icon={<SaveOutlined />} 
                        htmlType="submit" 
                        loading={loader} 
                        size="large" 
                        style={{ width: '200px' }}
                    >
                        Update Master
                    </Button>
                    <Button size="large" onClick={() => navigate('/product-list')}>
                        Cancel
                    </Button>
                </div>
            </Form>
        </div>
    );
};

export default UpdateProduct;