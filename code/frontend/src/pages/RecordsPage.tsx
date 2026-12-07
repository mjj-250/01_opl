import { useEffect, useState } from 'react';
import {
  ThunderboltOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  FileTextOutlined,
  SmileOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  Row,
  Select,
  Slider,
  Space,
  Typography,
} from 'antd';
import { useApp } from '../app/AppContext';
import { APP_TODAY } from '../utils/format';

const statusNames = {
  pending: '待开始',
  doing: '进行中',
  completed: '已完成',
  abandoned: '已放弃',
} as const;

export function RecordsPage() {
  const { records, tasks, updateRecord } = useApp();
  const [selectedDate, setSelectedDate] = useState(APP_TODAY);
  const current = records.find(record => record.date === selectedDate) ?? records[0];
  const [review, setReview] = useState(current.review);
  const [energy, setEnergy] = useState(current.energy);
  const [mood, setMood] = useState(current.mood);

  useEffect(() => {
    setReview(current.review);
    setEnergy(current.energy);
    setMood(current.mood);
  }, [selectedDate]);

  const dayTasks = tasks.filter(task => task.plannedDate === selectedDate);
  const stats = [
    { icon: <ClockCircleOutlined />, label: '计划任务', value: dayTasks.length },
    { icon: <CheckCircleOutlined />, label: '已完成', value: dayTasks.filter(task => task.status === 'completed').length },
    { icon: <ThunderboltOutlined />, label: '进行中', value: dayTasks.filter(task => task.status === 'doing').length },
  ];

  return (
    <>
      <header className="page-heading">
        <div>
          <span className="eyebrow">AUTOMATIC DAILY SUMMARY</span>
          <Typography.Title level={1}>每天留下一点线索。</Typography.Title>
          <Typography.Paragraph type="secondary">
            系统汇总任务变化，你只需补充复盘、精力和心情。
          </Typography.Paragraph>
        </div>
      </header>

      <div className="records-layout">
        <Card className="record-dates" title="日期">
          <Space orientation="vertical" size={6} style={{ width: '100%' }}>
            {records.map(record => (
              <Button
                key={record.date}
                block
                type={selectedDate === record.date ? 'primary' : 'text'}
                icon={<FileTextOutlined />}
                className="record-date-button"
                onClick={() => setSelectedDate(record.date)}
              >
                <span>{record.date}{record.date === APP_TODAY ? ' · 今天' : ''}</span>
              </Button>
            ))}
          </Space>
        </Card>

        <div className="record-main">
          <div className="record-stats">
            {stats.map(stat => (
              <Card key={stat.label}>
                <div className="record-stat">
                  <span className="summary-icon">{stat.icon}</span>
                  <span><small>{stat.label}</small><strong>{stat.value}</strong></span>
                </div>
              </Card>
            ))}
          </div>

          <Card
            title={`${selectedDate} · 自动汇总`}
            extra={<Typography.Text type="secondary">保存复盘不会修改任务</Typography.Text>}
          >
            <div className="auto-summary">
              {dayTasks.length ? dayTasks.map(task => (
                <div key={task.id}>
                  <span className={`record-status status-${task.status}`} />
                  <strong>{task.name}</strong>
                  <Typography.Text type="secondary">{statusNames[task.status]}</Typography.Text>
                </div>
              )) : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="这一天没有计划任务" />}
            </div>

            <Form
              layout="vertical"
              onFinish={() => updateRecord({ date: selectedDate, review, energy, mood })}
            >
              <Form.Item label="今日复盘">
                <Input.TextArea
                  rows={5}
                  value={review}
                  onChange={event => setReview(event.target.value)}
                  placeholder="今天哪些事情顺利？什么阻碍了行动？明天准备怎样调整？"
                />
              </Form.Item>
              <Row gutter={18}>
                <Col xs={24} sm={12}>
                  <Form.Item label={`精力指数：${energy} / 5`}>
                    <Slider
                      min={1}
                      max={5}
                      value={energy}
                      onChange={setEnergy}
                      marks={{ 1: '1', 3: '3', 5: '5' }}
                    />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item label="心情">
                    <Select
                      value={mood}
                      onChange={setMood}
                      suffix={<SmileOutlined />}
                      options={['平静', '充实', '开心', '疲惫', '焦虑'].map(item => ({ value: item, label: item }))}
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Button type="primary" htmlType="submit">保存每日记录</Button>
            </Form>
          </Card>
        </div>
      </div>
    </>
  );
}
