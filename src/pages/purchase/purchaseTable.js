import React from 'react';
import { Table, Button } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';

const PurchaseItemTable = ({ items, onDelete }) => {
    const columns = [
        { title: 'SN', render: (t, r, i) => i + 1, width: 40 },
        { title: 'PRODUCT', dataIndex: 'medicine_name', width: 140 },
        { title: 'BATCH', dataIndex: 'batch_no', width: 70 },
        { title: 'EXP', dataIndex: 'expiry_date', width: 60 },
        { title: 'QTY', dataIndex: 'quantity', width: 50 },
        { title: 'RATE', dataIndex: 'purchase_rate', width: 70 },
        {
            title: 'CGST', width: 80,
            render: (r) => (
                <div style={{ fontSize: '11px', lineHeight: '1.2' }}>
                    <div style={{ color: '#888' }}>@{(r.gst_percent / 2)}%</div>
                    <div style={{ fontWeight: 'bold' }}>{r.cgst_amount}</div>
                </div>
            )
        },
        {
            title: 'SGST', width: 80,
            render: (r) => (
                <div style={{ fontSize: '11px', lineHeight: '1.2' }}>
                    <div style={{ color: '#888' }}>@{(r.gst_percent / 2)}%</div>
                    <div style={{ fontWeight: 'bold' }}>{r.sgst_amount}</div>
                </div>
            )
        },
        {
            title: 'DIS%',
            dataIndex: 'discount_percent',
            width: 60,
            render: t => t > 0 ? <span style={{ color: 'green' }}>{t}%</span> : '0%'
        },
        { title: 'TAX AMT', dataIndex: 'tax_amount', width: 70, render: t => <span style={{ color: 'red', fontSize: '12px' }}>{t}</span> },
        { title: 'AMOUNT', dataIndex: 'net_amount', render: t => <b>{t}</b> },
        {
            title: 'ACT', width: 50,
            render: (_, r) => (
                <Button type="text" danger icon={<DeleteOutlined />} onClick={() => onDelete(r.key)} />
            )
        }
    ];

    return (
        <div style={{ border: '1px solid #f0f0f0', background: 'white', minHeight: '300px' }}>
            <Table dataSource={items} columns={columns} pagination={false} size="small" bordered scroll={{ y: 300 }} rowKey="key" />
        </div>
    );
};

export default PurchaseItemTable;