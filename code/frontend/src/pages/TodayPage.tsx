import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRightOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  LockOutlined,
  MoonOutlined,
  PlusOutlined,
  SunOutlined,
  AimOutlined,
} from '@ant-design/icons';
import { Button, Card, Progress, Space, Tag, Typography } from 'antd';
import { useApp } from '../app/AppContext';
import { QuadrantBoard } from '../components/tasks/QuadrantBoard';
import { TaskDetail } from '../components/tasks/TaskDetail';
import { TaskForm } from '../components/tasks/TaskForm';
import { APP_TODAY } from '../utils/format';

export function TodayPage() {
  const { tasks, goals, notify } = useApp();
  const [creating, setCreating] = useState(false);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const navigate = useNavigate();
  const todayTasks = tasks.filter(task => task.plannedDate === APP_TODAY);
  const currentGoal = goals.find(goal => goal.id === 'g1')!;

  const summary = [
    { icon: <ClockCircleOutlined />, label: '今日任务', value: todayTasks.length },
    { icon: <AimOutlined />, label: '进行中', value: tasks.filter(task => task.status === 'doing').length },
    { icon: <LockOutlined />, label: '手动归类', value: tasks.filter(task => task.manualLocked).length },
    { icon: <CheckCircleOutlined />, label: '今日完成', value: todayTasks.filter(task => task.status === 'completed').length },
  ];

  return (
    <>
      <header className="page-heading">
        <div>
          <span className="eyebrow">2026年11月27日 · 星期五</span>
          <Typography.Title level={1}>今天，从一个小动作开始。</Typography.Title>
          <Typography.Paragraph type="secondary">不用等待状态，先完成启动动作。</Typography.Paragraph>
        </div>
        <Space className="heading-actions" wrap>
          <Button icon={<SunOutlined />} onClick={() => notify('早间计划：可直接拖动任务或在详情中调整今天安排')}>
            早间计划
          </Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
            临时任务
          </Button>
        </Space>
      </header>

      <Card className="day-summary-card">
        <div className="day-summary">
          {summary.map(item => (
            <div className="summary-item" key={item.label}>
              <span className="summary-icon">{item.icon}</span>
              <span><small>{item.label}</small><strong>{item.value}</strong></span>
            </div>
          ))}
          <p>任务由模块规划生成，四象限按属性展示</p>
        </div>
      </Card>

      <div className="today-workspace">
        <section>
          <div className="section-heading">
            <div>
              <h2>任务四象限</h2>
              <p>拖动卡片可手动归类，恢复自动前不会被时间规则覆盖。</p>
            </div>
            <Tag>今天 · 已锁定</Tag>
          </div>
          <QuadrantBoard
            tasks={tasks.filter(task => task.status !== 'abandoned')}
            onOpen={setSelectedTask}
          />
        </section>

        <aside className="today-insights">
          <Card className="goal-panel" title="本月主阶段目标">
            <Tag color="warning">健身 · 家庭训练</Tag>
            <Typography.Paragraph>{currentGoal.description}</Typography.Paragraph>
            <div className="progress-label">
              <span>执行进度</span>
              <strong>{currentGoal.current} / {currentGoal.target} {currentGoal.unit}</strong>
            </div>
            <Progress
              percent={Math.min(100, currentGoal.current / currentGoal.target * 100)}
              showInfo={false}
            />
            <Typography.Text type="secondary" className="small-note">
              执行数据与身体效果分开记录，月末手动验收。
            </Typography.Text>
          </Card>

          <Card className="method-panel">
            <span className="method-symbol">↳</span>
            <span className="eyebrow">LOW-FRICTION START</span>
            <h2>启动动作</h2>
            <p>把任务缩小为一个具体的身体第一步。</p>
            <blockquote>“先换上运动服。”</blockquote>
            <Typography.Text type="secondary" className="small-note">
              字段允许留空，模块可预填，你可以随时修改。
            </Typography.Text>
          </Card>

          <Card className="review-panel">
            <MoonOutlined className="review-icon" />
            <div>
              <h2>晚间复盘</h2>
              <p>处理延期与放弃，留下今天的记录。</p>
              <Button type="link" className="text-button" onClick={() => navigate('/records')}>
                进入复盘 <ArrowRightOutlined />
              </Button>
            </div>
          </Card>
        </aside>
      </div>

      {creating && <TaskForm onClose={() => setCreating(false)} />}
      {selectedTask && <TaskDetail taskId={selectedTask} onClose={() => setSelectedTask(null)} />}
    </>
  );
}
