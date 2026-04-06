import React, { useState, useRef } from 'react';
import { Form, Input, Button, Spin } from 'antd';
import { LoadingOutlined, UserAddOutlined } from '@ant-design/icons';
import { SuccessToast, ErrorToast } from "../widgets/AppToast";
import { ADD_SUPPLIER_API } from '../apis/apis';

const { TextArea } = Input;

const AddSupplier = () => {
  const [form] = Form.useForm();
  const [loader, setLoader] = useState(false);

  const nameRef = useRef(null);
  const mobileRef = useRef(null);
  const emailRef = useRef(null);
  const gstRef = useRef(null);
  const addressRef = useRef(null);
  const saveBtnRef = useRef(null);

  const changeFocus = (e, nextRef) => {
    e.preventDefault();
    nextRef?.current?.focus();
  };

  const handleAddSupplier = async () => {
    try {
      const values = await form.validateFields();
      setLoader(true);

      const formData = new FormData();
      
      formData.append('name', values.name);
      formData.append('mobile', values.mobile);
      formData.append('email', values.email || '');
      formData.append('gst_number', values.gst_number || '');
      formData.append('address', values.address || '');

      const response = await ADD_SUPPLIER_API(formData);
      
      if (response && response.data && response.data.status) {
        SuccessToast("Success", "Supplier Added Successfully!");
        form.resetFields();
        nameRef.current.focus(); 
      } else {
        ErrorToast("Failed", response?.data?.message || "Could not add supplier");
      }
    } catch (error) {
      if (error.response) {
        if (error.response.status === 401) {
            ErrorToast("Unauthorized", "Session expired. Please login again.");
        } else if (error.response.status === 500) {
            ErrorToast("Server Error", "Something went wrong on the server!");
        } else {
            ErrorToast("Error", error.response.data.message || "Something went wrong");
        }
      } else {
        ErrorToast("Validation", "Please fill required fields or check connection");
      }
    } finally {
      setLoader(false);
    }
  };

  return (
    <div className="col">
      <Form form={form} layout="vertical">
        <div className="theme-content-head">
          <div className="theme-content-left-head">
            <h3><UserAddOutlined /> Add New Supplier</h3>
          </div>
        </div>

        <div className="row">
          <div className="col-6">
            <div className="input-box">
              <label>Supplier / Agency Name <i style={{ color: "red" }}>*</i></label>
              <Form.Item name="name" rules={[{ required: true, message: '' }]} noStyle>
                <Input ref={nameRef} placeholder="Ex: Sharma Distributors" onPressEnter={(e) => changeFocus(e, mobileRef)} />
              </Form.Item>
            </div>
          </div>
          <div className="col-6">
            <div className="input-box">
              <label>Mobile Number <i style={{ color: "red" }}>*</i></label>
              <Form.Item name="mobile" rules={[{ required: true, message: '' }, { pattern: /^[0-9]{10}$/, message: 'Invalid Mobile' }]} noStyle>
                <Input ref={mobileRef} placeholder="9876543210" maxLength={10} onPressEnter={(e) => changeFocus(e, emailRef)} />
              </Form.Item>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-6">
            <div className="input-box">
              <label>Email ID</label>
              <Form.Item name="email" rules={[{ type: 'email', message: 'Invalid Email' }]} noStyle>
                <Input ref={emailRef} placeholder="supplier@gmail.com" onPressEnter={(e) => changeFocus(e, gstRef)} />
              </Form.Item>
            </div>
          </div>
          <div className="col-6">
            <div className="input-box">
              <label>GST Number</label>
              <Form.Item name="gst_number" noStyle>
                <Input ref={gstRef} placeholder="GSTIN123456" style={{ textTransform: 'uppercase' }} onPressEnter={(e) => changeFocus(e, addressRef)} />
              </Form.Item>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-12">
            <div className="input-box">
              <label>Full Address <i style={{ color: "red" }}>*</i></label>
              <Form.Item name="address" rules={[{ required: true, message: '' }]} noStyle>
                <TextArea ref={addressRef} rows={3} placeholder="Shop No, Street, City, State..." maxLength={200}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveBtnRef.current.focus(); }}}
                />
              </Form.Item>
            </div>
          </div>
        </div>
        <br />
        <div className="row">
          <Button ref={saveBtnRef} className="save_btn" type="primary" onClick={handleAddSupplier} style={{ width: '150px' }} loading={loader}>
             {loader ? "Saving..." : "Save Supplier"}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default AddSupplier;