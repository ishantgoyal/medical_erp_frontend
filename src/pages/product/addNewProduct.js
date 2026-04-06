import React, { useRef, useState } from 'react';
import { Form, Input, Button, Select, InputNumber, notification, Row, Col } from 'antd';
import { MedicineBoxOutlined, SaveOutlined, AlertOutlined } from '@ant-design/icons';
import { ADD_PRODUCT } from '../../apis/apis'; 

const { Option } = Select;

const AddProduct = ({ refreshList }) => {
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);

    // REFS
    const nameRef = useRef(null);
    const typeRef = useRef(null);
    const packRef = useRef(null);
    const hsnRef = useRef(null);
    const convRef = useRef(null);
    const mrpRef = useRef(null);
    const rateRef = useRef(null);
    const gstRef = useRef(null);
    const discRef = useRef(null);
    const reorderRef = useRef(null); // New Ref
    const companyRef = useRef(null);
    const saveBtnRef = useRef(null);

    const changeFocus = (e, nextRef) => {
        if (e && e.preventDefault) e.preventDefault();
        nextRef?.current?.focus();
    };

    const onFinish = async (values) => {
        setLoading(true);
        try {
            const formData = new FormData();
            
            formData.append('medicine_name', values.medicine_name);
            formData.append('product_type', values.product_type); 
            formData.append('pack', values.pack || ''); 
            formData.append('hsn', values.hsn || ''); 
            formData.append('conv', values.conv || 1); 
            formData.append('mrp', values.mrp || 0); 
            formData.append('purchase_rate', values.purchase_rate || 0); 
            formData.append('gst_percent', values.gst_percent); 
            formData.append('discount_percent', values.discount_percent || 0); 
            formData.append('company_name', values.company_name || '');
            formData.append('reorder_level', values.reorder_level || 0); // Sent to Backend

            const response = await ADD_PRODUCT(formData);

            if (response.data.status) {
                notification.success({ message: 'Success', description: 'Product added successfully!' });
                form.resetFields();
                if (refreshList) refreshList();
                setTimeout(() => nameRef.current.focus(), 100); 
            } else {
                notification.error({ message: 'Failed', description: response.data.message });
            }
        } catch (error) {
            notification.error({ message: 'Error', description: 'Check connection' });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="col" style={{ padding: '15px', background: '#fff', borderRadius: '8px' }}>
            <Form 
                form={form} 
                layout="vertical" 
                onFinish={onFinish} 
                initialValues={{ product_type: 'Tab', gst_percent: 5, conv: 1, discount_percent: 0, reorder_level: 10 }}
            >
                <div className="theme-content-head" style={{ marginBottom: '20px' }}>
                    <h3><MedicineBoxOutlined /> Add Medicine (Master)</h3>
                </div>

                <Row gutter={10}>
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
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="pack" label="Pack">
                            <Input ref={packRef} placeholder="1*10" onPressEnter={(e) => changeFocus(e, hsnRef)} />
                        </Form.Item>
                    </Col>
                </Row>

                <Row gutter={10}>
                    <Col span={6}>
                        <Form.Item name="hsn" label="HSN Code">
                            <Input ref={hsnRef} placeholder="3004" onPressEnter={(e) => changeFocus(e, convRef)} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="conv" label="Conv. Factor">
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

                <Row gutter={10}>
                    <Col span={6}>
                        <Form.Item name="gst_percent" label="GST (%)">
                            <Select ref={gstRef} style={{ width: '100%' }} onChange={() => discRef.current.focus()}>
                                
                                <Option value={5}>5%</Option>
                                <Option value={12}>12%</Option>
                                <Option value={18}>18%</Option>
                            </Select>
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="discount_percent" label="Default Disc%">
                            <InputNumber ref={discRef} style={{ width: '100%' }} min={0} max={100} onPressEnter={(e) => changeFocus(e, reorderRef)} />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="reorder_level" label="Low Stock Warning (Qty)">
                            <InputNumber 
                                ref={reorderRef} 
                                style={{ width: '100%', border: '1px solid #ffa39e' }} 
                                min={0} 
                                placeholder="Min Qty" 
                                onPressEnter={(e) => changeFocus(e, companyRef)} 
                            />
                        </Form.Item>
                    </Col>
                    <Col span={6}>
                        <Form.Item name="company_name" label="Company Name">
                            <Input ref={companyRef} placeholder="e.g. Micro Labs" onPressEnter={() => saveBtnRef.current.click()} />
                        </Form.Item>
                    </Col>
                </Row>

                <div style={{ marginTop: '20px', textAlign: 'right' }}>
                    <Button 
                        ref={saveBtnRef} 
                        type="primary" 
                        icon={<SaveOutlined />} 
                        htmlType="submit" 
                        loading={loading}
                        size="large"
                    >
                        Save to Master
                    </Button>
                </div>
            </Form>
        </div>
    );
};

export default AddProduct;