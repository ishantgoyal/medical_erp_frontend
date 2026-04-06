import React, { useState } from 'react';
import { Button, Checkbox, Input, Spin, Row, Col } from 'antd';
import './login.css'; 
import { EyeInvisibleOutlined, EyeTwoTone, LoadingOutlined, PhoneOutlined, LockOutlined, UserAddOutlined, LoginOutlined } from '@ant-design/icons';
import { LOGIN_API } from '../apis/apis'; 
import { useNavigate } from 'react-router-dom';
import { SuccessToast, ErrorToast } from "../widgets/AppToast";

const Login = () => {
  const navigate = useNavigate();
  const [mobile, set_mobile] = useState('');
  const [password, set_password] = useState('');
  const [remember, set_remember] = useState(false);
  const [loader, set_loader] = useState(false);
  const [errors, set_errors] = useState({});

  const toggleChecked = () => {
    set_remember(!remember);
  };


  const login = async () => {
    if (!mobile || !password) {
      ErrorToast("Missing Info", "Please enter mobile and password.");
      return;
    }
    if (mobile.length < 10) {
        ErrorToast("Invalid Mobile", "Please enter valid 10 digit mobile.");
        return;
    }
    set_loader(true);
    set_errors({});

    try {
      const payload = {
        mobile: mobile,
        password: password
      };

      const response = await LOGIN_API(payload); 
      console.log("Login Response:", response);
      if (response && response.data) {
        if (response.data.status === true) {
          const apiData = response.data.data; 
          const userData = apiData.user;

          localStorage.setItem("login_token", apiData.login_token);
          localStorage.setItem("user_data", JSON.stringify(userData));

          localStorage.setItem("shop_name", userData.shop_name || "My Shop");
          localStorage.setItem("user_id", userData.id);

          SuccessToast("Welcome Back!", `Login Successful! Opening ${userData.shop_name}...`);

          window.location.href = "/dashboard"; 

        } else {
          set_errors(response.data.errors || {});
          ErrorToast("Login Failed", response.data.message || "Invalid Credentials");
        }

      } else {
        ErrorToast("Server Error", "No response from server.");
      }

    } catch (error) {
      console.error("Login Error:", error);
      ErrorToast("Error", "Something went wrong.");
    } finally {
      set_loader(false);
    }
  };

  return (
    <div className='login-box' style={{ maxWidth: '400px', margin: '50px auto', padding: '30px', boxShadow: '0 4px 15px rgba(0,0,0,0.1)', borderRadius: '8px', background: 'white' }}>
      
      <div className='login-box-head' style={{ textAlign: 'center', marginBottom: '30px' }}>
        <h4 style={{ color: '#1890ff', margin: 0 }}>Medical SaaS ERP</h4>
        <h2 style={{ marginTop: '5px' }}>Store Login</h2>
        {errors?.try && <span style={{ color: "red", display:"block" }}>{errors?.try}</span>}
        {errors?.catch && <span style={{ color: "red", display:"block" }}>{errors?.catch}</span>}
      </div>
      
      <div className='login-box-body'>
        
        {/* --- MOBILE INPUT --- */}
        <div className='input-box' style={{ marginBottom: '15px' }}>
          <label style={{fontWeight: '500', fontSize: '12px'}}>Mobile Number</label>
          <Input 
            prefix={<PhoneOutlined style={{color: '#bfbfbf'}} />}
            placeholder="10 Digit Mobile" 
            value={mobile} 
            maxLength={10}
            onChange={(e) => {
                // Sirf numbers allow karo
                const val = e.target.value.replace(/\D/g, '');
                set_mobile(val);
            }} 
            autoComplete="off" 
            size="large"
          />
          {errors?.mobile && <span style={{ color: "red", fontSize:'12px' }}>{errors?.mobile}</span>}
        </div>
        
        {/* --- PASSWORD INPUT --- */}
        <div className='input-box' style={{ marginBottom: '15px' }}>
          <label style={{fontWeight: '500', fontSize: '12px'}}>Password</label>
          <Input.Password 
            prefix={<LockOutlined style={{color: '#bfbfbf'}} />}
            placeholder="Password" 
            value={password} 
            onChange={(e) => set_password(e.target.value)} 
            iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
            size="large"
            onPressEnter={login} // Enter dabane par login ho
          />
          {errors?.password && <span style={{ color: "red", fontSize:'12px' }}>{errors?.password}</span>}
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px' }}>
            <Checkbox checked={remember} onChange={toggleChecked}>Remember me</Checkbox>
            <span style={{ cursor: "pointer", color: '#1890ff' }} onClick={() => navigate('/reset-password')}>
                Forgot Password?
            </span>
        </div>
        
        {/* --- BUTTONS SECTION (Login & Register) --- */}
        <div className='input-box'>
          {loader ? (
             <Button type="primary" block size="large" style={{ background: "#001529", borderColor: "#001529" }} disabled>
               <Spin indicator={<LoadingOutlined style={{ fontSize: '18px', color: "#fff", marginRight: "5px" }} />} /> 
               Logging in...
             </Button>
          ) : (
             <Row gutter={10}>
                 {/* Login Button */}
                 <Col span={12}>
                    <Button 
                        type="primary" 
                        block 
                        size="large" 
                        onClick={login}
                        icon={<LoginOutlined />}
                        style={{ background: "#001529", borderColor: "#001529" }}
                    >
                        LOGIN
                    </Button>
                 </Col>

                 {/* Register Button */}
                 <Col span={12}>
                    <Button 
                        block 
                        size="large" 
                        onClick={() => navigate('/register')}
                        icon={<UserAddOutlined />}
                    >
                        REGISTER
                    </Button>
                 </Col>
             </Row>
          )}
        </div>

        <div style={{textAlign: 'center', marginTop: '20px', fontSize: '12px', color: '#888'}}>
            © 2026 Esant Medical Software
        </div>

      </div>
    </div>
  );
};

export default Login;