import { useState } from 'react';
import {
  ArrowDownOutlined,
  ArrowUpOutlined,
  BankOutlined,
  PlusOutlined,
  FundOutlined,
  WalletOutlined,
} from '@ant-design/icons';
import {
  Alert,
  Button,
  Card,
  Col,
  DatePicker,
  Empty,
  Form,
  Input,
  InputNumber,
  Modal,
  Row,
  Segmented,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useApp } from '../app/AppContext';
import type { TransactionType } from '../types';
import { calculateFinance } from '../utils/finance';
import { APP_TODAY, money } from '../utils/format';

type DraftTransactionType = 'expense' | 'income' | 'repayment';

interface TransactionFormValues {
  type: DraftTransactionType;
  amount: number;
  date: Dayjs;
  category: string;
  accountId: string;
  creditAccountId?: string;
  note?: string;
}

const typeNames: Record<TransactionType, string> = {
  expense: '支出',
  income: '收入',
  repayment: '还贷',
  adjustment: '余额校准',
};

export function FinancePage() {
  const { accounts, transactions, addTransaction, calibrateAccount } = useApp();
  const summary = calculateFinance(accounts, transactions);
  const [creating, setCreating] = useState(false);
  const [calibrating, setCalibrating] = useState<string | null>(null);
  const [targetBalance, setTargetBalance] = useState(0);
  const [form] = Form.useForm<TransactionFormValues>();
  const type = Form.useWatch('type', form) ?? 'expense';
  const accountId = Form.useWatch('accountId', form) ?? 'cash';

  const assets = accounts.filter(account => account.kind === 'asset');
  const credits = accounts.filter(account => account.kind === 'credit');
  const selectedAccount = accounts.find(account => account.id === accountId);

  const openCalibration = (id: string, balance: number) => {
    setCalibrating(id);
    setTargetBalance(balance);
  };

  const submit = (values: TransactionFormValues) => {
    addTransaction({
      type: values.type,
      amount: values.amount,
      date: values.date.format('YYYY-MM-DD'),
      category: values.category,
      accountId: values.accountId,
      creditAccountId: values.type === 'repayment' ? values.creditAccountId : undefined,
      note: values.note ?? '',
    });
    setCreating(false);
  };

  const changeType = (nextType: DraftTransactionType) => {
    if (nextType === 'repayment') {
      form.setFieldsValue({ accountId: 'bank', category: '信用还款' });
    } else if (type === 'repayment') {
      form.setFieldsValue({
        accountId: 'cash',
        category: nextType === 'income' ? '工资收入' : '日常消费',
      });
    }
  };

  const summaryItems = [
    { icon: <WalletOutlined />, label: '总资产', value: summary.totalAssets, note: '现金、银行卡与支付余额' },
    { icon: <BankOutlined />, label: '信用负债', value: summary.totalLiabilities, note: '花呗、美团月付等待还金额' },
    { icon: <FundOutlined />, label: '净资产', value: summary.netAssets, note: '总资产 − 信用负债', net: true },
    { icon: <ArrowUpOutlined />, label: '累计支出', value: summary.totalExpenses, note: '还贷不重复计入支出' },
  ];

  return (
    <>
      <header className="page-heading">
        <div>
          <span className="eyebrow">PERSONAL FINANCE</span>
          <Typography.Title level={1}>看清流水，也看清净资产。</Typography.Title>
          <Typography.Paragraph type="secondary">
            信用消费只记一次支出；还贷减少负债。所有账户从 0 开始，允许负数。
          </Typography.Paragraph>
        </div>
        <Space className="heading-actions" wrap>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>记一笔</Button>
        </Space>
      </header>

      <Row gutter={[14, 14]} className="finance-summary">
        {summaryItems.map(item => (
          <Col xs={24} sm={12} xl={6} key={item.label}>
            <Card className={`finance-stat ${item.net ? 'net-assets' : ''}`}>
              <span><span className="summary-icon">{item.icon}</span>{item.label}</span>
              <Typography.Title level={3}>{money(item.value)}</Typography.Title>
              <Typography.Text type="secondary">{item.note}</Typography.Text>
            </Card>
          </Col>
        ))}
      </Row>

      <div className="finance-layout">
        <Card
          title="账户与平台"
          extra={<Typography.Text type="secondary">余额可校准</Typography.Text>}
        >
          <Typography.Paragraph type="secondary" className="card-description">
            真实余额稳定后，可通过校准写入；校准会留下调整流水。
          </Typography.Paragraph>
          <div className="account-list">
            {accounts.map(account => (
              <div className="account-row" key={account.id}>
                <span className={`account-icon ${account.kind}`}>
                  {account.kind === 'credit' ? <BankOutlined /> : <WalletOutlined />}
                </span>
                <span className="account-name">
                  <strong>{account.name}</strong>
                  <small>{account.kind === 'credit' ? '信用负债' : '资产账户'}</small>
                </span>
                <b className={summary.balances[account.id] < 0 ? 'negative' : ''}>
                  {money(summary.balances[account.id])}
                </b>
                <Button type="link" size="small" onClick={() => openCalibration(account.id, summary.balances[account.id])}>
                  校准
                </Button>
              </div>
            ))}
          </div>
        </Card>

        <Card title="流水明细" extra={<Tag>{transactions.length} 条记录</Tag>}>
          <div className="transaction-list">
            {transactions.map(transaction => {
              const account = accounts.find(item => item.id === transaction.accountId);
              const isIncome = transaction.type === 'income' || (transaction.type === 'adjustment' && transaction.amount > 0);
              return (
                <div className="transaction-row" key={transaction.id}>
                  <span className={`transaction-direction ${transaction.type}`}>
                    {isIncome ? <ArrowDownOutlined /> : <ArrowUpOutlined />}
                  </span>
                  <span className="transaction-main">
                    <strong>{transaction.category}</strong>
                    <small>
                      {transaction.date} · {account?.name}
                      {transaction.note ? ` · ${transaction.note}` : ''}
                    </small>
                  </span>
                  <b className={isIncome ? 'income' : ''}>
                    {isIncome ? '+' : '−'}{money(Math.abs(transaction.amount))}
                  </b>
                  <Tag className="transaction-type">{typeNames[transaction.type]}</Tag>
                </div>
              );
            })}
            {transactions.length === 0 && (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="从第一笔流水开始" />
            )}
          </div>
        </Card>
      </div>

      {creating && (
        <Modal
          open
          title="记录一笔流水"
          okText="保存流水"
          cancelText="取消"
          onCancel={() => setCreating(false)}
          onOk={() => form.submit()}
          width={620}
          destroyOnHidden
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={submit}
            preserve={false}
            initialValues={{
              type: 'expense',
              amount: undefined,
              date: dayjs(APP_TODAY),
              category: '日常消费',
              accountId: 'cash',
              creditAccountId: 'huabei',
              note: '',
            }}
          >
            <Form.Item name="type" label="流水类型">
              <Segmented
                block
                onChange={value => changeType(value as DraftTransactionType)}
                options={[
                  { value: 'expense', label: '支出' },
                  { value: 'income', label: '收入' },
                  { value: 'repayment', label: '还贷' },
                ]}
              />
            </Form.Item>
            <Row gutter={14}>
              <Col xs={24} sm={12}>
                <Form.Item name="amount" label="金额" rules={[{ required: true, message: '请输入金额' }]}>
                  <InputNumber min={0.01} step={0.01} precision={2} style={{ width: '100%' }} placeholder="0.00" />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="date" label="日期" rules={[{ required: true }]}>
                  <DatePicker style={{ width: '100%' }} />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="category" label="分类" rules={[{ required: true, whitespace: true }]}>
              <Input />
            </Form.Item>
            <Form.Item
              name="accountId"
              label={type === 'repayment' ? '还款来源账户' : type === 'income' ? '收入进入账户' : '支付账户 / 信用平台'}
            >
              <Select
                options={(type === 'expense' ? accounts : assets).map(account => ({
                  value: account.id,
                  label: account.name,
                }))}
              />
            </Form.Item>
            {type === 'repayment' && (
              <Form.Item name="creditAccountId" label="还贷平台" rules={[{ required: true }]}>
                <Select options={credits.map(account => ({ value: account.id, label: account.name }))} />
              </Form.Item>
            )}
            <Form.Item name="note" label="备注">
              <Input placeholder="可留空" />
            </Form.Item>
            {type === 'expense' && selectedAccount?.kind === 'credit' && (
              <Alert
                type="info"
                showIcon
                message="这笔信用消费会计入支出并增加负债；以后还贷不会再次计入支出。"
              />
            )}
          </Form>
        </Modal>
      )}

      {calibrating && (
        <Modal
          open
          title="余额校准"
          okText="确认校准"
          cancelText="取消"
          onCancel={() => setCalibrating(null)}
          onOk={() => {
            calibrateAccount(calibrating, targetBalance);
            setCalibrating(null);
          }}
        >
          <Typography.Paragraph type="secondary">
            为 {accounts.find(account => account.id === calibrating)?.name} 设置当前真实余额，
            系统自动生成差额调整流水。
          </Typography.Paragraph>
          <Typography.Text strong>真实余额（允许负数）</Typography.Text>
          <InputNumber
            autoFocus
            step={0.01}
            precision={2}
            value={targetBalance}
            onChange={value => setTargetBalance(value ?? 0)}
            style={{ width: '100%', marginTop: 8 }}
          />
        </Modal>
      )}
    </>
  );
}
