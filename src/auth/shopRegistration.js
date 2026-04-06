import React, { useState } from "react";
import { Button, Input, Spin, Row, Col, Typography, Divider } from "antd";
import {
    LoadingOutlined,
    EyeInvisibleOutlined,
    EyeTwoTone,
    UserOutlined,
    ShopOutlined,
    PhoneOutlined,
    FileProtectOutlined,
    HomeOutlined
} from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import axios from 'axios';
import { ErrorToast, SuccessToast } from "../widgets/AppToast";
import { REGTRATION_API } from "../apis/apis";
// import "./registration.css"; 

const { Title } = Typography;
const { TextArea } = Input;

const Register = () => {
    const navigate = useNavigate();

    // --- STATES ---
    const [loader, set_loader] = useState(false);
    const [errors, set_errors] = useState({});

    // Owner Details
    const [name, set_name] = useState("");
    const [mobile, set_mobile] = useState("");
    const [password, set_password] = useState("");

    // Shop Details
    const [shop_name, set_shop_name] = useState("");
    const [shop_address, set_shop_address] = useState("");
    const [dl_number, set_dl_number] = useState("");
    const [gst_number, set_gst_number] = useState("");

    // --- API CALL ---
    const handleRegistration = async () => {
        // 1. Client Side Validation
        let tempErrors = {};
        if (!name) tempErrors.name = "Owner Name is required";
        if (!mobile) tempErrors.mobile = "Mobile Number is required";
        if (mobile.length !== 10) tempErrors.mobile = "Enter valid 10 digit mobile";
        if (!password) tempErrors.password = "Password is required";
        if (!shop_name) tempErrors.shop_name = "Shop Name is required";
        if (!dl_number) tempErrors.dl_number = "DL Number is required";
        if (!shop_address) tempErrors.shop_address = "Address is required";

        set_errors(tempErrors);
        if (Object.keys(tempErrors).length > 0) return;

        try {
            set_loader(true);
            const payload = {
                name,
                mobile,
                password,
                shop_name,
                shop_address,
                dl_number,
                gst_number
            };

            const response = await REGTRATION_API(payload);
            console.log("Registration Response:", response);

            if (response.data.status) {
                SuccessToast(
                    "Success",
                    "Medical Store Registered Successfully! Please Login."
                );
                navigate("/"); 
            } else {
                ErrorToast("Registration Failed", response.data.message);
            }

        } catch (error) {
            console.error(error);
            ErrorToast("Error Occurred", error.response?.data?.message || "Server Connection Failed");
        } finally {
            set_loader(false);
        }
    };
    
    const styles = {
        container: { background: "#f0f2f5", minHeight: "100vh", padding: "40px 20px", display: 'flex', justifyContent: 'center' },
        card: { background: "#fff", padding: "30px", borderRadius: "8px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", width: '100%', maxWidth: '900px' },
        headTitle: { color: "#001529", marginBottom: "5px" },
        sectionTitle: { color: "#1890ff", marginTop: "0px" },
        inputBox: { marginBottom: "15px" },
        label: { display: "block", marginBottom: "5px", fontWeight: "500", fontSize: "13px", color: "#333" },
        errorText: { color: "red", fontSize: "11px", marginTop: "2px", display: "block" },
        btn: { background: "#001529", borderColor: "#001529", height: "40px", fontSize: "15px", marginTop: "20px" }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>

                {/* --- HEADER --- */}
                <div style={{ textAlign: "center", marginBottom: "30px" }}>
                    <Title level={2} style={styles.headTitle}>Medical Software Registration</Title>
                    <span style={{ color: "#888" }}>Create your account to manage your Medical Store</span>
                </div>

                {/* --- SECTION 1: OWNER INFO --- */}
                <Divider orientation="left" style={{ borderColor: '#d9d9d9' }}>
                    <span style={{ color: '#001529', fontSize: '16px', fontWeight: 'bold' }}>Owner Information</span>
                </Divider>

                <Row gutter={20}>
                    {/* Name */}
                    <Col xs={24} sm={8}>
                        <div style={styles.inputBox}>
                            <label style={styles.label}>Owner Name <i style={{ color: "red" }}>*</i></label>
                            <Input
                                placeholder="Enter Full Name"
                                prefix={<UserOutlined style={{ color: '#ccc' }} />}
                                onChange={(e) => set_name(e.target.value)}
                            />
                            {errors?.name && <span style={styles.errorText}>{errors?.name}</span>}
                        </div>
                    </Col>

                    {/* Mobile */}
                    <Col xs={24} sm={8}>
                        <div style={styles.inputBox}>
                            <label style={styles.label}>Mobile Number (Login ID) <i style={{ color: "red" }}>*</i></label>
                            <Input
                                placeholder="10 Digit Mobile"
                                maxLength={10}
                                prefix={<PhoneOutlined style={{ color: '#ccc' }} />}
                                onChange={(e) => {
                                    const val = e.target.value.replace(/\D/g, '');
                                    set_mobile(val);
                                }}
                                value={mobile}
                            />
                            {errors?.mobile && <span style={styles.errorText}>{errors?.mobile}</span>}
                        </div>
                    </Col>

                    {/* Password */}
                    <Col xs={24} sm={8}>
                        <div style={styles.inputBox}>
                            <label style={styles.label}>Password <i style={{ color: "red" }}>*</i></label>
                            <Input.Password
                                placeholder="Create Password"
                                onChange={(e) => set_password(e.target.value)}
                                iconRender={(visible) => visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />}
                            />
                            {errors?.password && <span style={styles.errorText}>{errors?.password}</span>}
                        </div>
                    </Col>
                </Row>

                {/* --- SECTION 2: SHOP INFO --- */}
                <Divider orientation="left" style={{ borderColor: '#d9d9d9', marginTop: '10px' }}>
                    <span style={{ color: '#001529', fontSize: '16px', fontWeight: 'bold' }}>Shop Information</span>
                </Divider>

                <Row gutter={20}>
                    {/* Shop Name */}
                    <Col xs={24} sm={8}>
                        <div style={styles.inputBox}>
                            <label style={styles.label}>Shop Name <i style={{ color: "red" }}>*</i></label>
                            <Input
                                placeholder="e.g. Gupta Medicos"
                                prefix={<ShopOutlined style={{ color: '#ccc' }} />}
                                onChange={(e) => set_shop_name(e.target.value)}
                            />
                            {errors?.shop_name && <span style={styles.errorText}>{errors?.shop_name}</span>}
                        </div>
                    </Col>

                    {/* DL Number */}
                    <Col xs={24} sm={8}>
                        <div style={styles.inputBox}>
                            <label style={styles.label}>Drug License No. <i style={{ color: "red" }}>*</i></label>
                            <Input
                                placeholder="DL Number"
                                prefix={<FileProtectOutlined style={{ color: '#ccc' }} />}
                                onChange={(e) => set_dl_number(e.target.value)}
                            />
                            {errors?.dl_number && <span style={styles.errorText}>{errors?.dl_number}</span>}
                        </div>
                    </Col>

                    {/* GSTIN */}
                    <Col xs={24} sm={8}>
                        <div style={styles.inputBox}>
                            <label style={styles.label}>GST Number <span style={{ color: '#888', fontWeight: 'normal' }}>(Optional)</span></label>
                            <Input
                                placeholder="GSTIN"
                                prefix={<FileProtectOutlined style={{ color: '#ccc' }} />}
                                onChange={(e) => set_gst_number(e.target.value)}
                            />
                        </div>
                    </Col>

                    {/* Address */}
                    <Col xs={24} span={24}>
                        <div style={styles.inputBox}>
                            <label style={styles.label}>Shop Address <i style={{ color: "red" }}>*</i></label>
                            <TextArea
                                rows={2}
                                placeholder="Enter Full Shop Address"
                                onChange={(e) => set_shop_address(e.target.value)}
                            />
                            {errors?.shop_address && <span style={styles.errorText}>{errors?.shop_address}</span>}
                        </div>
                    </Col>
                </Row>

                <br />

                {/* --- SUBMIT BUTTON --- */}
                <div style={{ textAlign: 'center' }}>
                    {loader ? (
                        <Button type="primary" style={{ ...styles.btn, width: '200px' }} disabled>
                            <Spin
                                indicator={<LoadingOutlined style={{ fontSize: 18, color: "#fff", marginRight: 10 }} spin />}
                            />
                            Processing...
                        </Button>
                    ) : (
                        <Button
                            type="primary"
                            style={{ ...styles.btn, width: '200px' }}
                            onClick={handleRegistration}
                        >
                            REGISTER SHOP
                        </Button>
                    )}

                    <div style={{ marginTop: '15px' }}>
                        Already have an account? <span onClick={() => navigate('/')} style={{ color: '#1890ff', cursor: 'pointer', fontWeight: 'bold' }}>Login here</span>
                    </div>
                </div>

            </div>
        </div>
    );
};

export default Register;