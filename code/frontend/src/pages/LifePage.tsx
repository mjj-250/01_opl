import { useState } from 'react';
import type { KeyboardEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRightOutlined,
  CalendarOutlined,
  CheckOutlined,
  CoffeeOutlined,
  HeartOutlined,
  PlusOutlined,
  UndoOutlined,
} from '@ant-design/icons';
import { Button, Card, Empty, Progress, Space, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import { useApp } from '../app/AppContext';
import type { Task } from '../types';
import { APP_TODAY } from '../utils/format';
import { TaskDetail } from '../components/tasks/TaskDetail';
import { TaskForm } from '../components/tasks/TaskForm';

const statusMeta: Record<Task['status'], { label: string; color: string }> = {
  pending: { label: '待开始', color: 'default' },
  doing: { label: '进行中', color: 'processing' },
  completed: { label: '已完成', color: 'success' },
  abandoned: { label: '已放弃', color: 'error' },
};

export function LifePage() {
  const { modules, tasks, updateTaskStatus } = useApp();
  const navigate = useNavigate();
  const [creating, setCreating] = useState(false);
  const [selectedTask, setSelectedTask] = useState<string | null>(null);
  const [submoduleFilter, setSubmoduleFilter] = useState('all');

  const lifeModule = modules.find(module => module.id === 'life');
  const today = dayjs(APP_TODAY);
  const weekEnd = today.add(7, 'day').format('YYYY-MM-DD');

  const lifeTasks = tasks.filter(task => task.moduleId === 'life');
  const todayTasks = lifeTasks
    .filter(task => task.plannedDate === APP_TODAY)
    .sort((a, b) => (a.plannedTime || '99:99').localeCompare(b.plannedTime || '99:99'));
  const upcomingTasks = lifeTasks
    .filter(task => task.plannedDate > APP_TODAY && task.plannedDate <= weekEnd && task.status !== 'completed' && task.status !== 'abandoned')
    .sort((a, b) => `${a.plannedDate}${a.plannedTime}`.localeCompare(`${b.plannedDate}${b.plannedTime}`))
    .slice(0, 5);

  const filteredToday = submoduleFilter === 'all'
    ? todayTasks
    : todayTasks.filter(task => task.submoduleId === submoduleFilter);
  const completedToday = todayTasks.filter(task => task.status === 'completed').length;
  const activeToday = todayTasks.filter(task => task.status !== 'abandoned').length;
  const completion = activeToday === 0 ? 0 : Math.round(completedToday / activeToday * 100);
  const pendingToday = todayTasks.filter(task => task.status === 'pending' || task.status === 'doing').length;

  const submoduleName = (task: Task) =>
    lifeModule?.submodules.find(item => item.id === task.submoduleId)?.name ?? '生活杂事';

  const toggleComplete = (task: Task) => {
    updateTaskStatus(task.id, task.status === 'completed' ? 'pending' : 'completed');
  };

  const openTaskByKeyboard = (event: KeyboardEvent<HTMLDivElement>, taskId: string) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      setSelectedTask(taskId);
    }
  };

  if (!lifeModule) {
    return <Empty description="生活模块不存在" />;
  }

  return (
    <>
      <section className="life-hero">
        <div className="life-hero-copy">
          <span className="eyebrow">LIFE ASSISTANT · {today.format('M月D日 dddd')}</span>
          <Typography.Title level={1}>把照顾自己，放进今天。</Typography.Title>
          <Typography.Paragraph>
            {pendingToday > 0
              ? `今天还有 ${pendingToday} 件生活事项，按自己的节奏完成就好。`
              : '今天没有待处理的生活安排，可以留一点时间给自己。'}
          </Typography.Paragraph>
          <Space wrap>
            <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreating(true)}>
              新增生活安排
            </Button>
            <Button icon={<CalendarOutlined />} onClick={() => navigate('/calendar')}>
              打开日历
            </Button>
          </Space>
          <div className="life-stats">
            <div><strong>{todayTasks.length}</strong><span>今日事项</span></div>
            <div><strong>{completedToday}</strong><span>已经完成</span></div>
            <div><strong>{upcomingTasks.length}</strong><span>未来 7 天</span></div>
          </div>
        </div>
        <div className="life-hero-progress">
          <Progress
            type="circle"
            size={116}
            percent={completion}
            strokeColor="var(--accent)"
            railColor="var(--line)"
            format={percent => <span className="life-progress-value">{percent ?? 0}%</span>}
          />
          <span>今日完成</span>
        </div>
      </section>

      <div className="life-content-grid">
        <div className="life-main-column">
          <Card
            className="life-panel"
            title="今日生活时间线"
            extra={<Tag color="default">{filteredToday.length} 项</Tag>}
          >
            <div className="life-filter" role="group" aria-label="按生活子模块筛选">
              <button
                type="button"
                className={submoduleFilter === 'all' ? 'active' : ''}
                onClick={() => setSubmoduleFilter('all')}
              >
                全部
              </button>
              {lifeModule.submodules.map(submodule => (
                <button
                  type="button"
                  key={submodule.id}
                  className={submoduleFilter === submodule.id ? 'active' : ''}
                  onClick={() => setSubmoduleFilter(submodule.id)}
                >
                  {submodule.name}
                </button>
              ))}
            </div>

            <div className="life-task-list">
              {filteredToday.map(task => {
                const status = statusMeta[task.status];
                const completed = task.status === 'completed';
                return (
                  <div
                    className={`life-task ${completed ? 'is-completed' : ''}`}
                    key={task.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => setSelectedTask(task.id)}
                    onKeyDown={event => openTaskByKeyboard(event, task.id)}
                  >
                    <time className="life-task-time">
                      <strong>{task.plannedTime || '待定'}</strong>
                      <small>{task.plannedTime ? '计划时间' : '时间未定'}</small>
                    </time>
                    <div className="life-task-main">
                      <strong className="life-task-name">{task.name}</strong>
                      <small>
                        {submoduleName(task)}
                        {task.startAction ? ` · ${task.startAction}` : ''}
                      </small>
                    </div>
                    <Tag color={status.color}>{status.label}</Tag>
                    <Button
                      className="life-check-button"
                      type={completed ? 'text' : 'default'}
                      shape="circle"
                      aria-label={completed ? '恢复为待开始' : '标记完成'}
                      icon={completed ? <UndoOutlined /> : <CheckOutlined />}
                      onClick={event => {
                        event.stopPropagation();
                        toggleComplete(task);
                      }}
                    />
                  </div>
                );
              })}
              {filteredToday.length === 0 && (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="这个分类今天没有安排">
                  <Button type="link" onClick={() => setCreating(true)}>添加一件生活小事</Button>
                </Empty>
              )}
            </div>
          </Card>

          <Card
            className="life-panel"
            title="接下来的生活安排"
            extra={<Button type="link" onClick={() => navigate('/calendar')}>完整日历 <ArrowRightOutlined /></Button>}
          >
            <div className="life-upcoming-list">
              {upcomingTasks.map(task => (
                <div
                  className="life-upcoming-item"
                  key={task.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedTask(task.id)}
                  onKeyDown={event => openTaskByKeyboard(event, task.id)}
                >
                  <time>
                    <strong>{dayjs(task.plannedDate).format('DD')}</strong>
                    <span>{dayjs(task.plannedDate).format('M月')}</span>
                  </time>
                  <div>
                    <strong>{task.name}</strong>
                    <small>{submoduleName(task)} · {task.plannedTime || '时间未定'}</small>
                  </div>
                  <Tag color={statusMeta[task.status].color}>{statusMeta[task.status].label}</Tag>
                </div>
              ))}
              {upcomingTasks.length === 0 && (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="未来 7 天暂无安排" />
              )}
            </div>
          </Card>
        </div>

        <aside className="life-side-column">
          <Card className="life-panel" title="生活角落">
            <div className="life-space-list">
              {lifeModule.submodules.map((submodule, index) => (
                <div className="life-space-item" key={submodule.id}>
                  <span className="life-space-icon">{index === 0 ? <CoffeeOutlined /> : <HeartOutlined />}</span>
                  <div>
                    <strong>{submodule.name}</strong>
                    <small>{submodule.description}</small>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="life-panel" title="生活模块的方法">
            <ol className="method-list life-method-list">
              {lifeModule.methodology.map((method, index) => (
                <li key={method}><span>{index + 1}</span>{method}</li>
              ))}
            </ol>
          </Card>

          <Card className="life-calendar-card">
            <span className="life-calendar-icon"><CalendarOutlined /></span>
            <h3>生活事项进入日历</h3>
            <p>这里新增的安排会带着日期和时间同步到全局日历。后续“今天”只读取日历里的今日事项，不再维护另一套任务。</p>
            <Button type="link" onClick={() => navigate('/calendar')}>
              去日历看看 <ArrowRightOutlined />
            </Button>
          </Card>
        </aside>
      </div>

      {creating && (
        <TaskForm
          initialDate={APP_TODAY}
          initialModuleId="life"
          initialSubmoduleId={submoduleFilter === 'all' ? undefined : submoduleFilter}
          lockModule
          onClose={() => setCreating(false)}
        />
      )}
      {selectedTask && <TaskDetail taskId={selectedTask} onClose={() => setSelectedTask(null)} />}
    </>
  );
}
