import React, { useState } from 'react';
import { Database, Table, Key, ArrowRightLeft, FileSpreadsheet } from 'lucide-react';

const TABLES_METADATA = [
  {
    name: 'Customers',
    description: 'Core customer records and demographic details.',
    columns: [
      { name: 'id', type: 'INT', key: 'PRI', desc: 'Auto-increment primary key' },
      { name: 'name', type: 'VARCHAR(100)', key: null, desc: 'Full client name' },
      { name: 'email', type: 'VARCHAR(100)', key: null, desc: 'Client email address' },
      { name: 'city', type: 'VARCHAR(50)', key: null, desc: 'City location' },
      { name: 'age', type: 'INT', key: null, desc: 'Age in years' },
      { name: 'created_at', type: 'TIMESTAMP', key: null, desc: 'Record insertion timestamp' }
    ]
  },
  {
    name: 'Orders',
    description: 'Transaction history linked to customers.',
    columns: [
      { name: 'id', type: 'INT', key: 'PRI', desc: 'Auto-increment primary key' },
      { name: 'customer_id', type: 'INT', key: 'MUL', desc: 'Foreign key to Customers.id' },
      { name: 'product_name', type: 'VARCHAR(100)', key: null, desc: 'Product purchased' },
      { name: 'amount', type: 'DECIMAL(10,2)', key: null, desc: 'Order cost' },
      { name: 'order_date', type: 'DATE', key: null, desc: 'Purchase date' }
    ]
  },
  {
    name: 'UserNames',
    description: 'System login profile names.',
    columns: [
      { name: 'id', type: 'INT', key: 'PRI', desc: 'Auto-increment primary key' },
      { name: 'username', type: 'VARCHAR(50)', key: 'UNI', desc: 'Unique profile username' },
      { name: 'email', type: 'VARCHAR(100)', key: null, desc: 'User email address' },
      { name: 'age', type: 'INT', key: null, desc: 'Age in years' }
    ]
  },
  {
    name: 'RegistrationDetails',
    description: 'IP addresses and states for user profiles.',
    columns: [
      { name: 'id', type: 'INT', key: 'PRI', desc: 'Auto-increment primary key' },
      { name: 'username_id', type: 'INT', key: 'MUL', desc: 'Foreign key to UserNames.id' },
      { name: 'registration_date', type: 'DATE', key: null, desc: 'Registration calendar date' },
      { name: 'status', type: 'VARCHAR(20)', key: null, desc: 'State (Active, Pending, Suspended)' },
      { name: 'ip_address', type: 'VARCHAR(45)', key: null, desc: 'User connection IP' }
    ]
  }
];

export default function SchemaViewer() {
  const [activeTable, setActiveTable] = useState('Customers');
  const table = TABLES_METADATA.find(t => t.name === activeTable);

  return (
    <div className="glass-panel schema-viewer" style={{ padding: '1.25rem', height: '100%', display: 'flex', flexDirection: 'column', gap: '1rem', overflow: 'hidden' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', borderBottom: '1px solid var(--glass-border)', paddingBottom: '0.8rem' }}>
        <Database size={20} className="text-indigo" style={{ color: 'hsl(var(--accent-indigo))' }} />
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Database Catalog</h3>
      </div>
      
      <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.4 }}>
        Database schema: <code style={{ color: '#818cf8', background: 'rgba(99,102,241,0.1)', padding: '1px 4px', borderRadius: '4px' }}>ai_demo</code>. Select a table to view schema details:
      </p>

      {/* Table Selector Pills */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
        {TABLES_METADATA.map((tbl) => (
          <button
            key={tbl.name}
            onClick={() => setActiveTable(tbl.name)}
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
              padding: '0.6rem 0.8rem',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid',
              borderColor: activeTable === tbl.name ? 'rgba(99, 102, 241, 0.4)' : 'rgba(255, 255, 255, 0.03)',
              background: activeTable === tbl.name ? 'rgba(99, 102, 241, 0.12)' : 'rgba(255, 255, 255, 0.02)',
              color: activeTable === tbl.name ? '#a5b4fc' : 'var(--text-secondary)',
              cursor: 'pointer',
              fontWeight: activeTable === tbl.name ? 700 : 500,
              fontSize: '0.85rem',
              transition: 'all 0.2s ease',
              textAlign: 'left'
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Table size={15} style={{ opacity: activeTable === tbl.name ? 1 : 0.6 }} />
              {tbl.name}
            </span>
            {activeTable === tbl.name && (
              <span className="badge badge-indigo" style={{ padding: '0.1rem 0.3rem', fontSize: '0.65rem' }}>Active</span>
            )}
          </button>
        ))}
      </div>

      {/* Columns Schema Display */}
      {table && (
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '0.6rem', overflowY: 'auto', background: 'rgba(0,0,0,0.15)', borderRadius: 'var(--radius-md)', padding: '0.8rem' }} className="fade-in">
          <div style={{ paddingBottom: '0.5rem', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
            <h4 style={{ fontSize: '0.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>{table.name}</h4>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '0.1rem' }}>{table.description}</p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1 }}>
            {table.columns.map((col) => (
              <div key={col.name} style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', padding: '0.4rem 0.5rem', borderBottom: '1px solid rgba(255,255,255,0.02)' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: '0.8rem', fontFamily: 'var(--font-mono)', fontWeight: 600, color: '#fbbf24' }}>
                    {col.name}
                  </span>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', fontFamily: 'var(--font-mono)' }}>
                    {col.type}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.2rem' }}>
                  <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                    {col.desc}
                  </span>
                  {col.key && (
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.15rem', fontSize: '0.6rem', color: col.key === 'PRI' ? '#f43f5e' : '#38bdf8', fontWeight: 'bold' }}>
                      <Key size={10} />
                      {col.key}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
