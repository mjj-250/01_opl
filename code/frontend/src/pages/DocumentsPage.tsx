import { useState } from 'react';
import { FileAddOutlined, SearchOutlined } from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Empty,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Tag,
  Typography,
} from 'antd';
import { useApp } from '../app/AppContext';
import type { DocumentItem } from '../types';

const types: DocumentItem['type'][] = ['方法论', '正确做法', '错误记录', '攻略', '学习总结', '项目设计'];

interface DocumentFormValues {
  title: string;
  documentType: DocumentItem['type'];
  moduleId: string;
  linkedTaskId?: string;
  content: string;
}

export function DocumentsPage() {
  const { documents, modules, tasks, addDocument } = useApp();
  const [query, setQuery] = useState('');
  const [type, setType] = useState('全部');
  const [creating, setCreating] = useState(false);
  const [form] = Form.useForm<DocumentFormValues>();

  const filtered = documents.filter(document =>
    (type === '全部' || document.type === type) &&
    `${document.title}${document.content}`.toLowerCase().includes(query.toLowerCase()),
  );

  const submit = (values: DocumentFormValues) => {
    addDocument({
      title: values.title.trim(),
      type: values.documentType,
      moduleId: values.moduleId,
      content: values.content,
      linkedTaskId: values.linkedTaskId || undefined,
    });
    setCreating(false);
  };

  return (
    <>
      <header className="page-heading">
        <div>
          <span className="eyebrow">CONNECTED KNOWLEDGE</span>
          <Typography.Title level={1}>让经验能够被再次找到。</Typography.Title>
          <Typography.Paragraph type="secondary">
            统一文档库，关联模块、目标和任务；文档可以跨模块复用。
          </Typography.Paragraph>
        </div>
        <Space className="heading-actions" wrap>
          <Button type="primary" icon={<FileAddOutlined />} onClick={() => setCreating(true)}>
            新建文档
          </Button>
        </Space>
      </header>

      <div className="document-toolbar">
        <Input
          allowClear
          prefix={<SearchOutlined />}
          value={query}
          onChange={event => setQuery(event.target.value)}
          placeholder="搜索标题或内容"
          className="document-search"
        />
        <Space size={[6, 8]} wrap className="filter-chips">
          {['全部', ...types].map(item => (
            <Tag.CheckableTag
              key={item}
              checked={type === item}
              onChange={() => setType(item)}
            >
              {item}
            </Tag.CheckableTag>
          ))}
        </Space>
      </div>

      {filtered.length ? (
        <Row gutter={[16, 16]}>
          {filtered.map(document => {
            const module = modules.find(item => item.id === document.moduleId);
            const linkedTask = tasks.find(task => task.id === document.linkedTaskId);
            return (
              <Col xs={24} md={12} xxl={8} key={document.id}>
                <Card className="document-card">
                  <header>
                    <Tag color="processing">{document.type}</Tag>
                    <Typography.Text type="secondary">{document.updatedAt}</Typography.Text>
                  </header>
                  <Typography.Title level={3}>{document.title}</Typography.Title>
                  <Typography.Paragraph className="document-content">{document.content}</Typography.Paragraph>
                  <footer>
                    <Tag>{module?.name}</Tag>
                    {linkedTask && <Typography.Text type="secondary">关联：{linkedTask.name}</Typography.Text>}
                  </footer>
                </Card>
              </Col>
            );
          })}
        </Row>
      ) : (
        <Card><Empty description="没有找到匹配文档" /></Card>
      )}

      {creating && (
        <Modal
          open
          title="新建文档"
          okText="保存文档"
          cancelText="取消"
          onCancel={() => setCreating(false)}
          onOk={() => form.submit()}
          width={720}
          destroyOnHidden
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={submit}
            preserve={false}
            initialValues={{
              title: '',
              documentType: '方法论',
              moduleId: 'life',
              linkedTaskId: undefined,
              content: '',
            }}
          >
            <Form.Item name="title" label="文档标题" rules={[{ required: true, whitespace: true }]}>
              <Input autoFocus />
            </Form.Item>
            <Row gutter={14}>
              <Col xs={24} sm={12}>
                <Form.Item name="documentType" label="文档类型">
                  <Select options={types.map(item => ({ value: item, label: item }))} />
                </Form.Item>
              </Col>
              <Col xs={24} sm={12}>
                <Form.Item name="moduleId" label="所属模块">
                  <Select options={modules.map(module => ({ value: module.id, label: module.name }))} />
                </Form.Item>
              </Col>
            </Row>
            <Form.Item name="linkedTaskId" label="关联任务">
              <Select
                allowClear
                placeholder="不关联"
                options={tasks.map(task => ({ value: task.id, label: task.name }))}
              />
            </Form.Item>
            <Form.Item name="content" label="正文" rules={[{ required: true, whitespace: true }]}>
              <Input.TextArea
                className="document-editor"
                rows={9}
                placeholder="记录方法、正确做法、错误或总结……"
              />
            </Form.Item>
          </Form>
        </Modal>
      )}
    </>
  );
}
