import { useState } from 'react';
import { CheckOutlined, PlusOutlined, AimOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Form,
  Input,
  InputNumber,
  Modal,
  Progress,
  Row,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd';
import { useApp } from '../app/AppContext';
import type { Goal } from '../types';

interface GoalFormValues {
  title: string;
  moduleId: string;
  submoduleId?: string;
  period: string;
  description?: string;
  completionStandard: string;
  target: number;
  unit: string;
}

const statusNames: Record<Goal['status'], string> = {
  active: '进行中',
  queued: '排队中',
  paused: '已暂停',
  completed: '已验收',
};

const statusColors: Record<Goal['status'], string> = {
  active: 'processing',
  queued: 'default',
  paused: 'warning',
  completed: 'success',
};

export function GoalsPage() {
  const { goals, modules, addGoal, completeGoal } = useApp();
  const [creating, setCreating] = useState(false);
  const [form] = Form.useForm<GoalFormValues>();
  const moduleId = Form.useWatch('moduleId', form) ?? 'fitness';
  const module = modules.find(item => item.id === moduleId);

  const submit = (values: GoalFormValues) => {
    addGoal({
      id: `goal-${Date.now()}`,
      title: values.title.trim(),
      moduleId: values.moduleId,
      submoduleId: values.submoduleId || undefined,
      period: values.period,
      description: values.description ?? '',
      completionStandard: values.completionStandard.trim(),
      current: 0,
      target: values.target,
      unit: values.unit,
      status: 'active',
      milestones: [],
    });
    setCreating(false);
  };

  return (
    <>
      <header className="page-heading">
        <div>
          <span className="eyebrow">ONE ACTIVE MILESTONE</span>
          <Typography.Title level={1}>一个阶段，一个主目标。</Typography.Title>
          <Typography.Paragraph type="secondary">
            目标需要可观察的完成标准，最终由你验收，而不是打卡结束就自动完成。
          </Typography.Paragraph>
        </div>
        <Space className="heading-actions" wrap>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
            新建阶段目标
          </Button>
        </Space>
      </header>

      <Row gutter={[16, 16]}>
        {goals.map(goal => {
          const owner = modules.find(item => item.id === goal.moduleId);
          const submodule = owner?.submodules.find(item => item.id === goal.submoduleId);
          return (
            <Col xs={24} xl={12} xxl={8} key={goal.id}>
              <Card className={`goal-card status-${goal.status}`}>
                <header className="goal-header">
                  <Tag>{owner?.name}{submodule ? ` · ${submodule.name}` : ''}</Tag>
                  <Tag color={statusColors[goal.status]}>{statusNames[goal.status]}</Tag>
                </header>
                <Typography.Title level={3}>{goal.title}</Typography.Title>
                <Typography.Text type="secondary">{goal.period}</Typography.Text>
                <Typography.Paragraph className="goal-description">{goal.description}</Typography.Paragraph>

                <div className="completion-standard">
                  <AimOutlined />
                  <div>
                    <small>完成标准</small>
                    <strong>{goal.completionStandard}</strong>
                  </div>
                </div>

                <div className="progress-label">
                  <span>当前进度</span>
                  <strong>{goal.current} / {goal.target} {goal.unit}</strong>
                </div>
                <Progress percent={Math.min(100, goal.current / goal.target * 100)} />

                {goal.milestones.length > 0 && (
                  <ul className="milestone-list">
                    {goal.milestones.map(milestone => (
                      <li key={milestone.id} className={milestone.done ? 'done' : ''}>
                        <CheckOutlined />{milestone.title}
                      </li>
                    ))}
                  </ul>
                )}

                {goal.status === 'active' && (
                  <Button block onClick={() => completeGoal(goal.id)}>
                    确认达到标准并验收
                  </Button>
                )}
              </Card>
            </Col>
          );
        })}
      </Row>

      {creating && (
        <Modal
          open
          title="新建阶段目标"
          okText="创建目标"
          cancelText="取消"
          onCancel={() => setCreating(false)}
          onOk={() => form.submit()}
          width={680}
          destroyOnHidden
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={submit}
            preserve={false}
            initialValues={{
              title: '',
              moduleId: 'fitness',
              submoduleId: undefined,
              period: '2026.12.01 — 2026.12.31',
              description: '',
              completionStandard: '',
              target: 1,
              unit: '次',
            }}
          >
            <Form.Item name="title" label="目标名称" rules={[{ required: true, whitespace: true }]}>
              <Input autoFocus placeholder="例如：完成三个实践案例" />
            </Form.Item>
            <Row gutter={14}>
              <Col xs={24} sm={12}>
                <Form.Item name="moduleId" label="所属模块">
                  <Select
                    onChange={() => form.setFieldValue('submoduleId', undefined)}
                    options={modules.map(item => ({ value: item.id, label: item.name }))}
                  />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="submoduleId" label="子模块">
                  <Select
                    allowClear
                    placeholder="模块主目标"
                    options={module?.submodules.map(item => ({ value: item.id, label: item.name })) ?? []}
                  />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="period" label="阶段周期">
              <Input />
            </Form.Item>
            <Form.Item name="description" label="目标说明">
              <Input.TextArea rows={3} />
            </Form.Item>
            <Form.Item
              name="completionStandard"
              label="可观察的完成标准"
              rules={[{ required: true, whitespace: true, message: '请填写完成标准' }]}
            >
              <Input.TextArea rows={3} placeholder="达到什么结果才算完成？" />
            </Form.Item>
            <Row gutter={14}>
              <Col xs={24} sm={12}>
                <Form.Item name="target" label="目标数量" rules={[{ required: true }]}>
                  <InputNumber min={1} precision={0} style={{ width: '100%' }} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="unit" label="单位">
                  <Input />
                </Form.Item>
              </Col>
            </Row>
            <Typography.Paragraph type="secondary" className="field-help">
              新目标成为同一模块/子模块的主目标，原主目标自动转为排队。
            </Typography.Paragraph>
          </Form>
        </Modal>
      )}
    </>
  );
}
