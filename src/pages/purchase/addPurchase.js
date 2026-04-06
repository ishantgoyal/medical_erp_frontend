// import React, { useState, useRef, useEffect } from 'react';
// import { Form, Input, Select, Button, DatePicker, InputNumber, Row, Col, AutoComplete } from 'antd';
// import { SaveOutlined, PlusOutlined } from '@ant-design/icons';
// import { SuccessToast, ErrorToast } from "../../widgets/AppToast";
// import { ADD_PURCHASE_API, GET_SUPPLIERS_API, SEARCH_MEDICINE_API } from '../../apis/apis';
// import dayjs from 'dayjs';
// import PurchaseItemTable from '../purchase/purchaseTable'; 

// const { Option } = Select;

// const AddPurchaseScreen = () => {
//   const [form] = Form.useForm();
//   const [items, setItems] = useState([]);
//   const [supplierList, setSupplierList] = useState([]);
//   const [medOptions, setMedOptions] = useState([]); 
//   const [estimatedTotal, setEstimatedTotal] = useState(0); 
//   const [loader, setLoader] = useState(false);

//   // REFS
//   const invoiceRef = useRef(null);
//   const dateRef = useRef(null);
//   const medNameRef = useRef(null);
//   const typeRef = useRef(null);
//   const packRef = useRef(null);
//   const hsnRef = useRef(null);
//   const convRef = useRef(null);
//   const batchRef = useRef(null);
//   const expRef = useRef(null);
//   const qtyRef = useRef(null);
//   const mrpRef = useRef(null);
//   const rateRef = useRef(null);
//   const disRef = useRef(null);
//   const gstRef = useRef(null);
//   const addBtnRef = useRef(null);

//   useEffect(() => { fetchSuppliers(); }, []);

//   const fetchSuppliers = async () => {
//     try {
//       const response = await GET_SUPPLIERS_API();
//       if (response?.data?.status === true) setSupplierList(response?.data?.data);
//     } catch (error) { console.error(error); }
//   };

//   const handleMedSearch = async (value) => {
//     if (value.length > 1) {
//       try {
//         const res = await SEARCH_MEDICINE_API(value);
//         if (res?.data?.status) setMedOptions(res.data.data.map(item => ({ value: item.medicine_name })));
//       } catch (err) { console.error(err); }
//     } else { setMedOptions([]); }
//   };

//   const changeFocus = (e, nextRef) => { e.preventDefault(); nextRef?.current?.focus(); };

//   const handleExpiryChange = (e) => {
//     let val = e.target.value.replace(/\D/g, ''); 
//     if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
//     form.setFieldsValue({ expiry: val });
//   };

//   const handleAddItem = async () => {
//   try {
//     const values = await form.validateFields([
//       'medicine_name', 'medicine_type', 'packing', 'hsn', 'conversion', 
//       'batch_no', 'expiry', 'qty', 'mrp', 'price', 'discount_percent', 'gst'
//     ]);
    
//     const qty = parseFloat(values.qty);
//     const rate = parseFloat(values.price);
//     const discPer = parseFloat(values.discount_percent || 0); // values से उठाएं
//     const gstPer = parseFloat(values.gst || 0);

//     // कैलकुलेशन: Discount -> Taxable -> GST -> Net
//     const gross = rate * qty;
//     const discAmt = (gross * discPer) / 100;
//     const taxable = gross - discAmt;
//     const totalTaxVal = (taxable * gstPer) / 100;
//     const totalVal = taxable + totalTaxVal;

//     const newItem = {
//       key: Date.now(),
//       medicine_name: values.medicine_name,
//       product_type: values.medicine_type, // BACKEND SYNC: medicine_type -> product_type
//       pack: values.packing,               // BACKEND SYNC: packing -> pack
//       hsn: values.hsn,                    // BACKEND SYNC: hsn -> hsn
//       conv: values.conversion,            // BACKEND SYNC: conversion -> conv
//       batch_no: values.batch_no,
//       expiry_date: values.expiry, 
//       quantity: qty,       
//       mrp: values.mrp,
//       purchase_rate: rate,
//       discount_percent: discPer,          // बैकएंड में सेव करने के लिए
//       gst_percent: gstPer,        
//       net_amount: totalVal.toFixed(2), 
      
//       // UI Display के लिए (Table में दिखाने हेतु)
//       cgst_amount: (totalTaxVal / 2).toFixed(2),
//       sgst_amount: (totalTaxVal / 2).toFixed(2),
//       tax_amount: totalTaxVal.toFixed(2),
//     };

//     const updated = [...items, newItem];
//     setItems(updated);
//     setEstimatedTotal(updated.reduce((acc, curr) => acc + parseFloat(curr.net_amount), 0).toFixed(2));

//     // फॉर्म रीसेट (invoice details को छोड़कर)
//     form.setFieldsValue({
//       medicine_name: '', packing: '', hsn: '', batch_no: '', expiry: '', 
//       qty: '', mrp: '', price: '', discount_percent: 0, gst: 12, conversion: 1 
//     });
//     medNameRef.current.focus();
//   } catch (err) { 
//     ErrorToast("Validation", "Please fill all required item details"); 
//   }
// };
//   const handleDelete = (key) => {
//     const updated = items.filter(item => item.key !== key);
//     setItems(updated);
//     setEstimatedTotal(updated.reduce((acc, curr) => acc + parseFloat(curr.net_amount), 0).toFixed(2));
//   };

//   const handleSave = async () => {
//     try {
//       const header = await form.validateFields(['supplier_name', 'invoice_no', 'purchase_date']);
//       if (items.length === 0) return ErrorToast("Error", "No items added!");
//       setLoader(true);
//       const formData = new FormData();
//       formData.append('supplier_name', header.supplier_name);
//       formData.append('invoice_no', header.invoice_no);
//       formData.append('purchase_date', header.purchase_date.format('YYYY-MM-DD'));
//       formData.append('items', JSON.stringify(items)); 

//       const res = await ADD_PURCHASE_API(formData);
//       if (res?.data?.status) {
//         SuccessToast("Saved", res.data.message || "Invoice Saved!");
//         form.resetFields(); setItems([]); setEstimatedTotal(0);
//       } else { ErrorToast("Failed", res?.data?.message || "Could not save"); }
//     } catch (err) { console.error(err); } finally { setLoader(false); }
//   };

//   const styles = {
//     headerBar: { background: '#d6e4ff', padding: '10px 15px', borderBottom: '1px solid #99b3ff', marginBottom: '10px' },
//     label: { fontWeight: 'bold', fontSize: '11px', color: '#003eb3', display: 'block', marginBottom: '2px' },
//     inputRow: { background: '#f0f5ff', padding: '10px', border: '1px solid #adc6ff', marginBottom: '10px' },
//     footerBar: { background: '#001529', padding: '10px 20px', color: 'white', marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
//   };

//   return (
//     <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: '10px' }}>
//       <Form form={form} layout="vertical" initialValues={{ gst: 12, discount_percent: 0, medicine_type: 'Tab', conversion: 1 }}>
//         <div style={styles.headerBar}>
//           <Row gutter={10} align="middle">
//             <Col span={8}>
//               <span style={styles.label}>SUPPLIER NAME *</span>
//               <Form.Item name="supplier_name" noStyle rules={[{ required: true }]}>
//                 <Select showSearch placeholder="Select Party" style={{ width: '100%' }} size="small" onChange={() => invoiceRef.current.focus()}>
//                   {supplierList.map(s => <Option key={s.id} value={s.name}>{s.name}</Option>)}
//                 </Select>
//               </Form.Item>
//             </Col>
//             <Col span={4}>
//               <span style={styles.label}>INVOICE NO *</span>
//               <Form.Item name="invoice_no" noStyle rules={[{ required: true }]}><Input ref={invoiceRef} size="small" onPressEnter={(e) => changeFocus(e, dateRef)} /></Form.Item>
//             </Col>
//             <Col span={4}>
//               <span style={styles.label}>DATE</span>
//               <Form.Item name="purchase_date" noStyle initialValue={dayjs()}><DatePicker ref={dateRef} size="small" format="DD-MM-YYYY" style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, medNameRef)} /></Form.Item>
//             </Col>
//             <Col span={8} style={{ textAlign: 'right' }}><h3 style={{ margin: 0, color: '#003eb3' }}>PURCHASE ENTRY</h3></Col>
//           </Row>
//         </div>

//         <div style={styles.inputRow}>
//           <Row gutter={5}>
//             <Col span={3}>
//               <span style={styles.label}>PRODUCT</span>
//               <Form.Item name="medicine_name" noStyle rules={[{ required: true }]}><AutoComplete options={medOptions} onSearch={handleMedSearch} onSelect={(val) => { form.setFieldsValue({ medicine_name: val }); typeRef.current.focus(); }}><Input ref={medNameRef} size="small" onPressEnter={(e) => changeFocus(e, typeRef)} /></AutoComplete></Form.Item>
//             </Col>
//             <Col span={2}>
//               <span style={styles.label}>TYPE</span>
//               <Form.Item name="medicine_type" noStyle><Select ref={typeRef} size="small" onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, packRef)}><Option value="Tab">Tab</Option><Option value="Syp">Syp</Option><Option value="Inj">Inj</Option><Option value="Cap">Cap</Option></Select></Form.Item>
//             </Col>
//             <Col span={2}><span style={styles.label}>PACK</span><Form.Item name="packing" noStyle><Input ref={packRef} size="small" onPressEnter={(e) => changeFocus(e, hsnRef)} /></Form.Item></Col>
//             <Col span={2}><span style={styles.label}>HSN</span><Form.Item name="hsn" noStyle><Input ref={hsnRef} size="small" onPressEnter={(e) => changeFocus(e, convRef)} /></Form.Item></Col>
//             <Col span={1}><span style={styles.label}>CONV</span><Form.Item name="conversion" noStyle><InputNumber ref={convRef} size="small" style={{width:'100%'}} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, batchRef)} /></Form.Item></Col>
//             <Col span={2}><span style={styles.label}>BATCH</span><Form.Item name="batch_no" noStyle><Input ref={batchRef} size="small" style={{ textTransform: 'uppercase' }} onPressEnter={(e) => changeFocus(e, expRef)} /></Form.Item></Col>
//             <Col span={2}><span style={styles.label}>EXP</span><Form.Item name="expiry" noStyle><Input ref={expRef} size="small" placeholder="MM/YY" maxLength={5} onChange={handleExpiryChange} onPressEnter={(e) => changeFocus(e, qtyRef)} /></Form.Item></Col>
//             <Col span={2}><span style={styles.label}>QTY</span><Form.Item name="qty" noStyle><InputNumber ref={qtyRef} size="small" min={1} style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, mrpRef)} /></Form.Item></Col>
//             <Col span={2}><span style={styles.label}>MRP</span><Form.Item name="mrp" noStyle><InputNumber ref={mrpRef} size="small" min={0} style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, rateRef)} /></Form.Item></Col>
//             <Col span={2}><span style={styles.label}>P.RATE</span><Form.Item name="price" noStyle><InputNumber ref={rateRef} size="small" min={0} style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, disRef)} /></Form.Item></Col>
//             <Col span={1}><span style={styles.label}>DIS%</span><Form.Item name="discount_percent" noStyle><InputNumber ref={disRef} size="small" min={0} style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, gstRef)} /></Form.Item></Col>
//             <Col span={1}><span style={styles.label}>GST%</span><Form.Item name="gst" noStyle><Select ref={gstRef} size="small" onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, addBtnRef)}><Option value={5}>5</Option><Option value={12}>12</Option><Option value={18}>18</Option></Select></Form.Item></Col>
//             <Col span={2} style={{ display: 'flex', alignItems: 'flex-end' }}><Button ref={addBtnRef} type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddItem} block style={{ background: '#faad14', borderColor: '#faad14', color: 'black' }}>ADD</Button></Col>
//           </Row>
//         </div>

//         <PurchaseItemTable items={items} onDelete={handleDelete} />

//         <div style={styles.footerBar}>
//           <div>ITEMS: <b>{items.length}</b></div>
//           <div style={{ fontSize: '18px' }}>GRAND TOTAL: <span style={{ color: '#40a9ff', fontWeight: 'bold' }}>₹ {estimatedTotal}</span></div>
//           <Button type="primary" size="large" icon={<SaveOutlined />} loading={loader} onClick={handleSave} style={{ minWidth: '150px' }}>SAVE (F10)</Button>
//         </div>
//       </Form>
//     </div>
//   );
// };

// export default AddPurchaseScreen;






import React, { useState, useRef, useEffect } from 'react';
import { Form, Input, Select, Button, DatePicker, InputNumber, Row, Col, AutoComplete } from 'antd';
import { SaveOutlined, PlusOutlined } from '@ant-design/icons';
import { SuccessToast, ErrorToast } from "../../widgets/AppToast";
import { ADD_PURCHASE_API, GET_SUPPLIERS_API, SEARCH_MEDICINE_API } from '../../apis/apis';
import dayjs from 'dayjs';
import PurchaseItemTable from '../purchase/purchaseTable'; 

const { Option } = Select;

const AddPurchaseScreen = () => {
  const [form] = Form.useForm();
  const [items, setItems] = useState([]);
  const [supplierList, setSupplierList] = useState([]);
  const [medOptions, setMedOptions] = useState([]); 
  const [estimatedTotal, setEstimatedTotal] = useState(0); 
  const [loader, setLoader] = useState(false);
  
  // New state to hold the ID from Master
  const [selectedProductId, setSelectedProductId] = useState(null);

  // REFS
  const invoiceRef = useRef(null);
  const dateRef = useRef(null);
  const medNameRef = useRef(null);
  const typeRef = useRef(null);
  const packRef = useRef(null);
  const hsnRef = useRef(null);
  const convRef = useRef(null);
  const batchRef = useRef(null);
  const expRef = useRef(null);
  const qtyRef = useRef(null);
  const mrpRef = useRef(null);
  const rateRef = useRef(null);
  const disRef = useRef(null);
  const gstRef = useRef(null);
  const addBtnRef = useRef(null);

  useEffect(() => { fetchSuppliers(); }, []);

  const fetchSuppliers = async () => {
    try {
      const response = await GET_SUPPLIERS_API();
      if (response?.data?.status === true) setSupplierList(response?.data?.data);
    } catch (error) { console.error(error); }
  };

  const handleMedSearch = async (value) => {
    if (value.length > 1) {
      try {
        const res = await SEARCH_MEDICINE_API(value);
        if (res?.data?.status) {
          // Store full object in data key for autofill
          setMedOptions(res.data.data.map(item => ({ 
            value: item.medicine_name,
            data: item 
          })));
        }
      } catch (err) { console.error(err); }
    } else { setMedOptions([]); }
  };

  // NEW: Selection logic for Master Sync
  const onProductSelect = (value, option) => {
    const p = option.data;
    setSelectedProductId(p.id);

    form.setFieldsValue({
      medicine_name: p.medicine_name,
      medicine_type: p.product_type || 'Tab',
      packing: p.pack,       // DB pack -> Form packing
      hsn: p.hsn,            // DB hsn -> Form hsn
      conversion: p.conv,    // DB conv -> Form conversion
      mrp: p.mrp,
      price: p.purchase_rate,
      gst: p.gst_percent,
      discount_percent: p.discount_percent || 0
    });
    
    // Jump focus to Batch as other fields are autofilled
    setTimeout(() => batchRef.current.focus(), 100);
  };

  const changeFocus = (e, nextRef) => { e.preventDefault(); nextRef?.current?.focus(); };

  const handleExpiryChange = (e) => {
    let val = e.target.value.replace(/\D/g, ''); 
    if (val.length > 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
    form.setFieldsValue({ expiry: val });
  };

  const handleAddItem = async () => {
  try {
    const values = await form.validateFields([
      'medicine_name', 'medicine_type', 'packing', 'hsn', 'conversion', 
      'batch_no', 'expiry', 'qty', 'mrp', 'price', 'discount_percent', 'gst'
    ]);
    
    const qty = parseFloat(values.qty);
    const rate = parseFloat(values.price);
    const discPer = parseFloat(values.discount_percent || 0); 
    const gstPer = parseFloat(values.gst || 0);

    const gross = rate * qty;
    const discAmt = (gross * discPer) / 100;
    const taxable = gross - discAmt;
    const totalTaxVal = (taxable * gstPer) / 100;
    const totalVal = taxable + totalTaxVal;

    const newItem = {
      key: Date.now(),
      product_id: selectedProductId,      // Sending Master ID
      medicine_name: values.medicine_name,
      product_type: values.medicine_type, 
      pack: values.packing,               
      hsn: values.hsn,                    
      conv: values.conversion,            
      batch_no: values.batch_no.toUpperCase(),
      expiry_date: values.expiry, 
      quantity: qty,       
      mrp: values.mrp,
      purchase_rate: rate,
      discount_percent: discPer,          
      gst_percent: gstPer,        
      net_amount: totalVal.toFixed(2), 
      
      cgst_amount: (totalTaxVal / 2).toFixed(2),
      sgst_amount: (totalTaxVal / 2).toFixed(2),
      tax_amount: totalTaxVal.toFixed(2),
    };

    const updated = [...items, newItem];
    setItems(updated);
    setEstimatedTotal(updated.reduce((acc, curr) => acc + parseFloat(curr.net_amount), 0).toFixed(2));

    form.setFieldsValue({
      medicine_name: '', packing: '', hsn: '', batch_no: '', expiry: '', 
      qty: '', mrp: '', price: '', discount_percent: 0, gst: 12, conversion: 1 
    });
    setSelectedProductId(null);
    medNameRef.current.focus();
  } catch (err) { 
    ErrorToast("Validation", "Please fill all required item details"); 
  }
};

  const handleDelete = (key) => {
    const updated = items.filter(item => item.key !== key);
    setItems(updated);
    setEstimatedTotal(updated.reduce((acc, curr) => acc + parseFloat(curr.net_amount), 0).toFixed(2));
  };

  const handleSave = async () => {
    try {
      const header = await form.validateFields(['supplier_name', 'invoice_no', 'purchase_date']);
      if (items.length === 0) return ErrorToast("Error", "No items added!");
      setLoader(true);

      // MULTER COMPATIBLE: FormData
      const formData = new FormData();
      formData.append('supplier_name', header.supplier_name);
      formData.append('invoice_no', header.invoice_no);
      formData.append('purchase_date', header.purchase_date.format('YYYY-MM-DD'));
      formData.append('items', JSON.stringify(items)); 

      const res = await ADD_PURCHASE_API(formData);
      if (res?.data?.status) {
        SuccessToast("Saved", res.data.message || "Invoice Saved!");
        form.resetFields(); 
        setItems([]); 
        setEstimatedTotal(0);
      } else { 
        ErrorToast("Failed", res?.data?.message || "Could not save"); 
      }
    } catch (err) { 
        console.error(err); 
    } finally { 
        setLoader(false); 
    }
  };

  const styles = {
    headerBar: { background: '#d6e4ff', padding: '10px 15px', borderBottom: '1px solid #99b3ff', marginBottom: '10px' },
    label: { fontWeight: 'bold', fontSize: '11px', color: '#003eb3', display: 'block', marginBottom: '2px' },
    inputRow: { background: '#f0f5ff', padding: '10px', border: '1px solid #adc6ff', marginBottom: '10px' },
    footerBar: { background: '#001529', padding: '10px 20px', color: 'white', marginTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }
  };

  return (
    <div style={{ background: '#f5f5f5', minHeight: '100vh', padding: '10px' }}>
      <Form form={form} layout="vertical" initialValues={{ gst: 12, discount_percent: 0, medicine_type: 'Tab', conversion: 1 }}>
        <div style={styles.headerBar}>
          <Row gutter={10} align="middle">
            <Col span={8}>
              <span style={styles.label}>SUPPLIER NAME *</span>
              <Form.Item name="supplier_name" noStyle rules={[{ required: true }]}>
                <Select showSearch placeholder="Select Party" style={{ width: '100%' }} size="small" onChange={() => invoiceRef.current.focus()}>
                  {supplierList.map(s => <Option key={s.id} value={s.name}>{s.name}</Option>)}
                </Select>
              </Form.Item>
            </Col>
            <Col span={4}>
              <span style={styles.label}>INVOICE NO *</span>
              <Form.Item name="invoice_no" noStyle rules={[{ required: true }]}><Input ref={invoiceRef} size="small" onPressEnter={(e) => changeFocus(e, dateRef)} /></Form.Item>
            </Col>
            <Col span={4}>
              <span style={styles.label}>DATE</span>
              <Form.Item name="purchase_date" noStyle initialValue={dayjs()}><DatePicker ref={dateRef} size="small" format="DD-MM-YYYY" style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, medNameRef)} /></Form.Item>
            </Col>
            <Col span={8} style={{ textAlign: 'right' }}><h3 style={{ margin: 0, color: '#003eb3' }}>PURCHASE ENTRY</h3></Col>
          </Row>
        </div>

        <div style={styles.inputRow}>
          <Row gutter={5}>
            <Col span={3}>
              <span style={styles.label}>PRODUCT</span>
              <Form.Item name="medicine_name" noStyle rules={[{ required: true }]}>
                <AutoComplete 
                  options={medOptions} 
                  onSearch={handleMedSearch} 
                  onSelect={onProductSelect}
                >
                  <Input ref={medNameRef} size="small" onPressEnter={(e) => changeFocus(e, typeRef)} />
                </AutoComplete>
              </Form.Item>
            </Col>
            <Col span={2}>
              <span style={styles.label}>TYPE</span>
              <Form.Item name="medicine_type" noStyle><Select ref={typeRef} size="small" onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, packRef)}><Option value="Tab">Tab</Option><Option value="Syp">Syp</Option><Option value="Inj">Inj</Option><Option value="Cap">Cap</Option></Select></Form.Item>
            </Col>
            <Col span={2}><span style={styles.label}>PACK</span><Form.Item name="packing" noStyle><Input ref={packRef} size="small" onPressEnter={(e) => changeFocus(e, hsnRef)} /></Form.Item></Col>
            <Col span={2}><span style={styles.label}>HSN</span><Form.Item name="hsn" noStyle><Input ref={hsnRef} size="small" onPressEnter={(e) => changeFocus(e, convRef)} /></Form.Item></Col>
            <Col span={1}><span style={styles.label}>CONV</span><Form.Item name="conversion" noStyle><InputNumber ref={convRef} size="small" style={{width:'100%'}} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, batchRef)} /></Form.Item></Col>
            <Col span={2}><span style={styles.label}>BATCH</span><Form.Item name="batch_no" noStyle><Input ref={batchRef} size="small" style={{ textTransform: 'uppercase' }} onPressEnter={(e) => changeFocus(e, expRef)} /></Form.Item></Col>
            <Col span={2}><span style={styles.label}>EXP</span><Form.Item name="expiry" noStyle><Input ref={expRef} size="small" placeholder="MM/YY" maxLength={5} onChange={handleExpiryChange} onPressEnter={(e) => changeFocus(e, qtyRef)} /></Form.Item></Col>
            <Col span={2}><span style={styles.label}>QTY</span><Form.Item name="qty" noStyle><InputNumber ref={qtyRef} size="small" min={1} style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, mrpRef)} /></Form.Item></Col>
            <Col span={2}><span style={styles.label}>MRP</span><Form.Item name="mrp" noStyle><InputNumber ref={mrpRef} size="small" min={0} style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, rateRef)} /></Form.Item></Col>
            <Col span={2}><span style={styles.label}>P.RATE</span><Form.Item name="price" noStyle><InputNumber ref={rateRef} size="small" min={0} style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, disRef)} /></Form.Item></Col>
            <Col span={1}><span style={styles.label}>DIS%</span><Form.Item name="discount_percent" noStyle><InputNumber ref={disRef} size="small" min={0} style={{ width: '100%' }} onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, gstRef)} /></Form.Item></Col>
            <Col span={1}><span style={styles.label}>GST%</span><Form.Item name="gst" noStyle><Select ref={gstRef} size="small" onKeyDown={(e) => e.key === 'Enter' && changeFocus(e, addBtnRef)}><Option value={5}>5</Option><Option value={12}>12</Option><Option value={18}>18</Option></Select></Form.Item></Col>
            <Col span={2} style={{ display: 'flex', alignItems: 'flex-end' }}><Button ref={addBtnRef} type="primary" size="small" icon={<PlusOutlined />} onClick={handleAddItem} block style={{ background: '#faad14', borderColor: '#faad14', color: 'black' }}>ADD</Button></Col>
          </Row>
        </div>

        <PurchaseItemTable items={items} onDelete={handleDelete} />

        <div style={styles.footerBar}>
          <div>ITEMS: <b>{items.length}</b></div>
          <div style={{ fontSize: '18px' }}>GRAND TOTAL: <span style={{ color: '#40a9ff', fontWeight: 'bold' }}>₹ {estimatedTotal}</span></div>
          <Button type="primary" size="large" icon={<SaveOutlined />} loading={loader} onClick={handleSave} style={{ minWidth: '150px' }}>SAVE (F10)</Button>
        </div>
      </Form>
    </div>
  );
};

export default AddPurchaseScreen;











