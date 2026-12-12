import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { FormEvent, ReactNode } from 'react';
import {
  AppstoreOutlined,
  BookOutlined,
  CodeOutlined,
  DollarOutlined,
  HomeOutlined,
  PlusOutlined,
  TrophyOutlined,
} from '@ant-design/icons';
import { Button, Card, Empty, Input, Progress, Space, Tag, Typography } from 'antd';
import { useApp } from '../app/AppContext';
import { TaskDetail } from '../components/tasks/TaskDetail';
import { formatTaskTime } from '../utils/format';

const icons: Record<string, ReactNode> = {
  life: <HomeOutlined />,
  fitness: <TrophyOutlined />,
  learning: <BookOutlined />,
  development: <CodeOutlined />,
  games: <AppstoreOutlined />,
  finance: <DollarOutlined />,
};

export function ModulesPage() {
  const { modules, tasks, goals, addSubmodule } = useApp();
  const [selectedId, setSelectedId] = useState('fitness');
  const [newSubmodule, setNewSubmodule] = useState('');
  const [adding, setAdding] = useState(false);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const navigate = useNavigate();
  const selected = modules.find(module => module.id === selectedId)!;
  const selectedGoal = goals.find(goal => goal.moduleId === selectedId && goal.status === 'active');
  const moduleTasks = tasks.filter(task => task.moduleId === selectedId && task.status !== 'completed');

  const submitSubmodule = (event: FormEvent) => {
    event.preventDefault();
    if (!newSubmodule.trim()) return;
    addSubmodule(selectedId, newSubmodule.trim());
    setNewSubmodule('');
    setAdding(false);
  };

  return (
    <>
      <header className="page-heading">
        <div>
          <span className="eyebrow">MODULE-DRIVEN PLANNING</span>
          <Typography.Title level={1}>模块，不只是任务分类。</Typography.Title>
          <Typography.Paragraph type="secondary">
            每个模块拥有自己的目标、规划、任务、记录、文档和方法论。
          </Typography.Paragraph>
        </div>
      </header>

      <div className="module-layout">
        <section className="module-grid">
          {modules.map(module => {
            const active = selectedId === module.id;
            return (
              <Card
                key={module.id}
                hoverable
                className={`module-card ${active ? 'active' : ''}`}
                onClick={() => setSelectedId(module.id)}
                aria-selected={active}
              >
                <span className="module-icon" style={{ color: module.color }}>
                  {icons[module.id] ?? <AppstoreOutlined />}
                </span>
                <div>
                  <h2>{module.name}</h2>
                  <p>{module.description}</p>
                  <Typography.Text type="secondary" className="small-note">
                    {module.submodules.length} 个子模块 · {tasks.filter(task => task.moduleId === module.id).length} 个任务
                  </Typography.Text>
                </div>
              </Card>
            );
          })}
        </section>

        <Card className="module-detail">
          <header className="module-detail-title">
            <div>
              <span className="eyebrow">MODULE HOME</span>
              <h2>{selected.name}</h2>
              <Typography.Paragraph type="secondary">{selected.description}</Typography.Paragraph>
            </div>
            <Space wrap>
              {selectedId === 'life' && (
                <Button icon={<HomeOutlined />} onClick={() => navigate('/life')}>
                  打开生活助手
                </Button>
              )}
              <Button icon={<PlusOutlined />} onClick={() => setAdding(value => !value)}>
                子模块
              </Button>
            </Space>
          </header>

          {adding && (
            <form className="inline-form" onSubmit={submitSubmodule}>
              <Space.Compact style={{ width: '100%' }}>
                <Input
                  autoFocus
                  value={newSubmodule}
                  onChange={event => setNewSubmodule(event.target.value)}
                  placeholder="子模块名称"
                />
                <Button type="primary" htmlType="submit">添加</Button>
              </Space.Compact>
            </form>
          )}

          <div className="detail-section">
            <h3>子模块</h3>
            <div className="chip-list">
              {selected.submodules.map(submodule => (
                <Tag key={submodule.id} title={submodule.description}>{submodule.name}</Tag>
              ))}
            </div>
          </div>

          {selectedGoal && (
            <div className="detail-section goal-callout">
              <h3>当前主阶段目标</h3>
              <strong>{selectedGoal.title}</strong>
              <Typography.Paragraph type="secondary">{selectedGoal.completionStandard}</Typography.Paragraph>
              <Progress
                percent={Math.min(100, selectedGoal.current / selectedGoal.target * 100)}
                showInfo={false}
              />
            </div>
          )}

          <div className="detail-section">
            <h3>模块方法论</h3>
            <ol className="method-list">
              {selected.methodology.map((method, index) => (
                <li key={method}><span>{index + 1}</span>{method}</li>
              ))}
            </ol>
          </div>

          <div className="detail-section">
            <h3>模块任务</h3>
            <div className="compact-task-list">
              {moduleTasks.map(task => (
                <Button
                  type="text"
                  block
                  key={task.id}
                  className="compact-task"
                  onClick={() => setSelectedTask(task.id)}
                >
                  <span>
                    <strong>{task.name}</strong>
                    <small>{task.startAction || '未设置启动动作'}</small>
                  </span>
                  <time>{formatTaskTime(task.plannedDate, task.plannedTime)}</time>
                </Button>
              ))}
              {moduleTasks.length === 0 && <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="当前没有待处理任务" />}
            </div>
          </div>
        </Card>
      </div>

      {selectedTask && <TaskDetail taskId={selectedTask} onClose={() => setSelectedTask(null)} />}
    </>
  );
}
