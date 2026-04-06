import React, { useState, useRef, useEffect } from 'react';
import { Form, Input, Button, Spin } from 'antd';
import { UserOutlined, LoadingOutlined } from '@ant-design/icons';
import { SuccessToast, ErrorToast } from "../../widgets/AppToast";
import { UPDATE_SUPPLIER, GET_SUPPLIER_BY_ID_API } from '../../apis/apis'; // Dono APIs import karein
import { useParams } from 'react-router-dom';

const { TextArea } = Input;

const UpdateSupplier = () => {
  const { id } = useParams(); // URL se encoded ID uthayi
  const decodedId = atob(id); // btoa ko wapas normal ID banaya
  
  const [form] = Form.useForm();
  const [loader, setLoader] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  const nameRef = useRef(null);
  const mobileRef = useRef(null);
  const emailRef = useRef(null);
  const gstRef = useRef(null);
  const addressRef = useRef(null);
  const saveBtnRef = useRef(null);

  // --- Step 1: Page load hote hi Supplier ka data fetch karo ---
  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setPageLoading(true);
        const response = await GET_SUPPLIER_BY_ID_API(decodedId);
        
        if (response && response.data && response.data.status) {
          // --- Step 2: Form Manager ko data de do, wo fields khud bhar dega ---
          form.setFieldsValue(response.data.data);
        } else {
          ErrorToast("Error", response?.data?.message || "Supplier not found");
        }
      } catch (error) {
        console.error("Fetch Error:", error);
        ErrorToast("Error", "Failed to load supplier data");
      } finally {
        setPageLoading(false);
      }
    };

    fetchDetails();
  }, [decodedId, form]);

  const changeFocus = (e, nextRef) => {
    e.preventDefault();
    nextRef?.current?.focus();
  };

  const handleUpdateSupplier = async () => {
    try {
      const values = await form.validateFields();
      setLoader(true);
      
      const formData = new FormData();
      formData.append('name', values.name);
      formData.append('mobile', values.mobile);
      formData.append('email', values.email || '');
      formData.append('gst_number', values.gst_number || '');
      formData.append('address', values.address || '');
      // Backend ko ID params se milti hai, lekin body mein chahiye toh bhej sakte hain
      formData.append('id', decodedId); 

      const response = await UPDATE_SUPPLIER(decodedId, formData);
      if (response && response.data && response.data.status) {
        SuccessToast("Success", "Supplier Updated Successfully!");
      } else {
        ErrorToast("Failed", response?.data?.message || "Could not update supplier");
      }
    } catch (error) {
      console.error(error);
      ErrorToast("Error", "Check connection or validation");
    } finally {
      setLoader(false);
    }
  };

  // Agar data load ho raha ho toh spinner dikhao
  if (pageLoading) {
    return (
      <div style={{ textAlign: 'center', marginTop: '100px' }}>
        <Spin indicator={<LoadingOutlined style={{ fontSize: 40 }} spin />} tip="Fetching Supplier Data..." />
      </div>
    );
  }

  return (
    <div className="col">
      <Form form={form} layout="vertical">
        <div className="theme-content-head">
          <div className="theme-content-left-head">
            <h3><UserOutlined /> Update Supplier Details</h3>
          </div>
        </div>

        <div className="row">
          <div className="col-6">
            <div className="input-box">
              <label>Supplier / Agency Name <i style={{ color: "red" }}>*</i></label>
              <Form.Item name="name" rules={[{ required: true, message: 'Required' }]} noStyle>
                <Input ref={nameRef} placeholder="Ex: Sharma Distributors" onPressEnter={(e) => changeFocus(e, mobileRef)} />
              </Form.Item>
            </div>
          </div>
          <div className="col-6">
            <div className="input-box">
              <label>Mobile Number <i style={{ color: "red" }}>*</i></label>
              <Form.Item name="mobile" rules={[{ required: true, message: 'Required' }, { pattern: /^[0-9]{10}$/, message: 'Invalid' }]} noStyle>
                <Input ref={mobileRef} placeholder="9876543210" maxLength={10} onPressEnter={(e) => changeFocus(e, emailRef)} />
              </Form.Item>
            </div>
          </div>
        </div>

        <div className="row">
          <div className="col-6">
            <div className="input-box">
              <label>Email ID</label>
              <Form.Item name="email" rules={[{ type: 'email', message: 'Invalid' }]} noStyle>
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
              <Form.Item name="address" rules={[{ required: true, message: 'Required' }]} noStyle>
                <TextArea ref={addressRef} rows={3} placeholder="Shop No, Street, City, State..." maxLength={200}
                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); saveBtnRef.current.focus(); }}}
                />
              </Form.Item>
            </div>
          </div>
        </div>
        <br />
        <div className="row">
          <Button ref={saveBtnRef} className="save_btn" type="primary" onClick={handleUpdateSupplier} style={{ width: '180px' }} loading={loader}>
              {loader ? "Updating..." : "Update Supplier"}
          </Button>
        </div>
      </Form>
    </div>
  );
};

export default UpdateSupplier;