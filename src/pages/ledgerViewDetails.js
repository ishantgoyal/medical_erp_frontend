// import React, { useState, useEffect } from 'react';
// import { Form, Select, DatePicker, Button, Table, Card, Row, Col, Tag, Typography } from 'antd';
// import { SearchOutlined, PrinterOutlined } from '@ant-design/icons';
// import dayjs from 'dayjs';
// import { GET_SUPPLIERS_API, VIEW_SUPPLIER_LEDGER__API } from '../apis/apis';
// const { Option } = Select;
// const { Title, Text } = Typography;
// const { RangePicker } = DatePicker;

// const SupplierLedgerScreen = () => {
//     const [form] = Form.useForm();
    
//     // --- STATE ---
//     const [supplierList, setSupplierList] = useState([]);
//     const [ledgerData, setLedgerData] = useState([]);
//     const [loading, setLoading] = useState(false);
//     const [netBalance, setNetBalance] = useState(0);

//     // --- 1. LOAD SUPPLIERS ON STARTUP ---
//     useEffect(() => {
//         fetchSuppliers();
//     }, []);
 
//     const fetchSuppliers = async () => {
//         try {
//             const response = await GET_SUPPLIERS_API();
//             if (response?.data?.status === true) {
//                 setSupplierList(response.data.data);
//             }
//         } catch (error) {
//             console.error("Supplier Fetch Error:", error);
//         }
//     };

//     // --- 2. SEARCH LEDGER (MAIN LOGIC) ---
//     const handleSearch = async (values) => {
//         try {
//             setLoading(true);
            
//             let from_date = null;
//             let to_date = null;
//             if (values.date_range) {
//                 from_date = values.date_range[0].format('YYYY-MM-DD');
//                 to_date = values.date_range[1].format('YYYY-MM-DD');
//             }

//             const payload = {
//                 supplier_id: values.supplier_id, // Ab yahan sahi ID jayegi
//                 from_date: from_date,
//                 to_date: to_date
//             };

//             const res = await VIEW_SUPPLIER_LEDGER__API(payload);
//             console.log("Ledger API Response:", res);

//             if (res.data && res.data.status) {
//                 const data = res.data.data;
//                 setLedgerData(data);

//                 // Calculate Final Balance
//                 if (data.length > 0) {
//                     const lastRow = data[data.length - 1];
//                     setNetBalance(lastRow.balance);
//                 } else {
//                     setNetBalance(0);
//                 }
//             }
//         } catch (error) {
//             console.error("Ledger Error:", error);
//         } finally {
//             setLoading(false);
//         }
//     };

//     // --- 3. TABLE COLUMNS CONFIGURATION ---
//     const columns = [
//         {
//             title: 'Date',
//             dataIndex: 'date',
//             key: 'date',
//             width: 120,
//             render: (text) => dayjs(text).format('DD-MM-YYYY'), 
//         },
//         {
//             title: 'Particulars',
//             dataIndex: 'particulars',
//             key: 'particulars',
//             render: (text, record) => (
//                 <span>
//                     {record.type === 'BILL' ? (
//                         <Tag color="blue">BILL</Tag>
//                     ) : (
//                         <Tag color="green">PAYMENT</Tag>
//                     )}
//                     <span style={{ marginLeft: 8 }}>{text}</span>
//                 </span>
//             )
//         },
//         {
//             title: 'Debit (Paid)',
//             dataIndex: 'debit',
//             key: 'debit',
//             align: 'right',
//             render: (val) => val > 0 ? <span style={{ color: 'green', fontWeight: 'bold' }}>{Number(val).toFixed(2)}</span> : '-'
//         },
//         {
//             title: 'Credit (Purchase)',
//             dataIndex: 'credit',
//             key: 'credit',
//             align: 'right',
//             render: (val) => val > 0 ? <span style={{ color: 'red', fontWeight: 'bold' }}>{Number(val).toFixed(2)}</span> : '-'
//         },
//         {
//             title: 'Balance',
//             dataIndex: 'balance',
//             key: 'balance',
//             align: 'right',
//             render: (val) => <span style={{ fontWeight: 'bold' }}>{Number(val).toFixed(2)}</span>
//         },
//     ];

//     // --- STYLES ---
//     const styles = {
//         container: { padding: '20px', background: '#f0f2f5', minHeight: '100vh' },
//         card: { borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' },
//         balanceBox: { 
//             textAlign: 'right', 
//             padding: '10px', 
//             background: '#fffbe6', 
//             border: '1px solid #ffe58f', 
//             borderRadius: '4px',
//             marginTop: '10px'
//         }
//     };

//     return (
//         <div style={styles.container}>
//             <Card style={styles.card}>
                
//                 {/* HEADER */}
//                 <Row justify="space-between" align="middle" style={{ marginBottom: 20 }}>
//                     <Col>
//                         <Title level={3} style={{ margin: 0 }}>Supplier Ledger Account</Title>
//                     </Col>
//                     <Col>
//                         <Button icon={<PrinterOutlined />} onClick={() => window.print()}>
//                             Print Ledger
//                         </Button>
//                     </Col>
//                 </Row>

//                 {/* FILTERS */}
//                 <Form form={form} layout="vertical" onFinish={handleSearch}>
//                     <Row gutter={16} align="bottom">
//                         {/* 1. Select Supplier */}
//                         <Col span={8}>
//                             <Form.Item 
//                                 name="supplier_id" 
//                                 label="Select Supplier" 
//                                 rules={[{ required: true, message: 'Supplier select karna zaroori hai' }]}
//                             >
//                                 <Select 
//                                     showSearch 
//                                     placeholder="Search Supplier..."
//                                     optionFilterProp="children"
//                                     filterOption={(input, option) =>
//                                         (option?.children ?? '').toLowerCase().includes(input.toLowerCase())
//                                     }
//                                 >
//                                     {/* --- FIX 1: value me ID bhejna hai, Name nahi --- */}
//                                     {supplierList.map(s => (
//                                         <Option key={s.id} value={s.id}>
//                                             {s.name}
//                                         </Option>
//                                     ))}
//                                 </Select>
//                             </Form.Item>
//                         </Col>

//                         {/* 2. Date Range */}
//                         <Col span={8}>
//                             <Form.Item name="date_range" label="Select Date Range (Optional)">
//                                 <RangePicker style={{ width: '100%' }} format="DD-MM-YYYY" />
//                             </Form.Item>
//                         </Col>

//                         {/* 3. Search Button */}
//                         <Col span={8}>
//                             <Form.Item>
//                                 <Button type="primary" htmlType="submit" icon={<SearchOutlined />} loading={loading} block>
//                                     Get Statement
//                                 </Button>
//                             </Form.Item>
//                         </Col>
//                     </Row>
//                 </Form>

//                 {ledgerData.length > 0 && (
//                     <div style={styles.balanceBox}>
//                         <Text type="secondary">Net Closing Balance: </Text>
//                         <Title level={4} style={{ margin: 0, color: netBalance > 0 ? '#cf1322' : 'green' }}>
//                             ₹ {Number(netBalance).toFixed(2)}
//                         </Title>
//                     </div>
//                 )}

//                 <Table 
//                     columns={columns} 
//                     dataSource={ledgerData} 
//                     rowKey={(record) => record.id + record.type} 
//                     loading={loading}
//                     pagination={false} 
//                     bordered
//                     size="middle"
//                     style={{ marginTop: 20 }}
//                 />

//             </Card>
//         </div>
//     );
// };

// export default SupplierLedgerScreen;



import React, { useState, useEffect } from 'react';
import { Form, Select, DatePicker, Button, Table, Card, Row, Col, Tag, Typography } from 'antd';
import { SearchOutlined, PrinterOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { GET_SUPPLIERS_API, VIEW_SUPPLIER_LEDGER__API } from '../apis/apis';

const { Option } = Select;
const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const SupplierLedgerScreen = () => {
    const [form] = Form.useForm();
    const [supplierList, setSupplierList] = useState([]);
    const [ledgerData, setLedgerData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [netBalance, setNetBalance] = useState(0);

    useEffect(() => {
        fetchSuppliers();
    }, []);

    const fetchSuppliers = async () => {
        try {
            const res = await GET_SUPPLIERS_API();
            if (res?.data?.status) setSupplierList(res.data.data);
        } catch (error) { console.error(error); }
    };

    const handleSearch = async (values) => {
        try {
            setLoading(true);
            const payload = {
                supplier_id: values.supplier_id,
                from_date: values.date_range ? values.date_range[0].format('YYYY-MM-DD') : null,
                to_date: values.date_range ? values.date_range[1].format('YYYY-MM-DD') : null
            };

            const res = await VIEW_SUPPLIER_LEDGER__API(payload);
            if (res.data?.status) {
                const data = res.data.data;
                setLedgerData(data);
                setNetBalance(data.length > 0 ? data[data.length - 1].balance : 0);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const columns = [
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
            width: 110,
            render: (d) => dayjs(d).format('DD-MM-YYYY'),
        },
        {
            title: 'Particulars',
            dataIndex: 'particulars',
            key: 'particulars',
            render: (text, row) => (
                <>
                    <Tag color={row.type === 'BILL' ? 'blue' : 'green'}>{row.type}</Tag>
                    {text}
                </>
            )
        },
        {
            title: 'Paid (Debit)',
            dataIndex: 'debit',
            align: 'right',
            render: (v) => v > 0 ? <Text type="success">₹{Number(v).toFixed(2)}</Text> : '-'
        },
        {
            title: 'Purchase (Credit)',
            dataIndex: 'credit',
            align: 'right',
            render: (v) => v > 0 ? <Text type="danger">₹{Number(v).toFixed(2)}</Text> : '-'
        },
        {
            title: 'Balance',
            dataIndex: 'balance',
            align: 'right',
            render: (v) => <b>₹{Number(v).toFixed(2)}</b>
        },
    ];

    return (
        <div style={{ padding: '20px', background: '#f0f2f5', minHeight: '100vh' }}>
            <Card bordered={false} style={{ borderRadius: '8px' }}>
                <Row justify="space-between" style={{ marginBottom: 20 }}>
                    <Title level={4}>Supplier Ledger Statement</Title>
                    <Button icon={<PrinterOutlined />} onClick={() => window.print()}>Print</Button>
                </Row>

                <Form form={form} layout="vertical" onFinish={handleSearch}>
                    <Row gutter={16} align="bottom">
                        <Col span={8}>
                            <Form.Item name="supplier_id" label="Supplier" rules={[{ required: true }]}>
                                <Select showSearch placeholder="Select Supplier" optionFilterProp="children">
                                    {supplierList.map(s => <Option key={s.id} value={s.id}>{s.name}</Option>)}
                                </Select>
                            </Form.Item>
                        </Col>
                        <Col span={10}>
                            <Form.Item name="date_range" label="Date Period (Optional)">
                                <RangePicker style={{ width: '100%' }} format="DD-MM-YYYY" />
                            </Form.Item>
                        </Col>
                        <Col span={6}>
                            <Form.Item>
                                <Button type="primary" htmlType="submit" icon={<SearchOutlined />} loading={loading} block>
                                    View Ledger
                                </Button>
                            </Form.Item>
                        </Col>
                    </Row>
                </Form>

                <Table 
                    columns={columns} 
                    dataSource={ledgerData} 
                    rowKey={(r) => r.type + r.id}
                    loading={loading}
                    pagination={false}
                    bordered
                    size="middle"
                    summary={pageData => {
                        let tDebit = 0; let tCredit = 0;
                        pageData.forEach(r => { tDebit += Number(r.debit); tCredit += Number(r.credit); });
                        return (
                            <Table.Summary fixed>
                                <Table.Summary.Row style={{ background: '#fafafa' }}>
                                    <Table.Summary.Cell index={0} colSpan={2}><b>Total Current Period</b></Table.Summary.Cell>
                                    <Table.Summary.Cell index={1} align="right"><b style={{color:'green'}}>₹{tDebit.toFixed(2)}</b></Table.Summary.Cell>
                                    <Table.Summary.Cell index={2} align="right"><b style={{color:'red'}}>₹{tCredit.toFixed(2)}</b></Table.Summary.Cell>
                                    <Table.Summary.Cell index={3} align="right"><b>₹{netBalance}</b></Table.Summary.Cell>
                                </Table.Summary.Row>
                            </Table.Summary>
                        );
                    }}
                />
            </Card>
        </div>
    );
};

export default SupplierLedgerScreen;