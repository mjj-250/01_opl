import { Alert, Button, Descriptions, Modal, Select, Space, Tag, Typography } from 'antd';
import { useApp } from '../../app/AppContext';
import type { QuadrantId } from '../../types';
import { formatTaskTime } from '../../utils/format';
import { getQuadrant, quadrantNames } from '../../utils/tasks';

export function TaskDetail({ taskId, onClose }: { taskId: string; onClose: () => void }) {
  const { tasks, modules, goals, moveTask, restoreTask, updateTaskStatus } = useApp();
  const task = tasks.find(item => item.id === taskId);
  if (!task) return null;

  const module = modules.find(item => item.id === task.moduleId);
  const goal = goals.find(item => item.id === task.goalId);

  return (
    <Modal
      open
      title="任务详情"
      onCancel={onClose}
      width={580}
      footer={[
        <Button key="restore" disabled={!task.manualLocked} onClick={() => restoreTask(task.id)}>
          恢复自动归类
        </Button>,
        <Button key="close" type="primary" onClick={onClose}>完成</Button>,
      ]}
    >
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <div>
          <Typography.Title level={4} className="detail-title">{task.name}</Typography.Title>
          <Space wrap>
            <Tag color="default">{module?.name ?? '临时事务'}</Tag>
            <Typography.Text type="secondary">
              {formatTaskTime(task.plannedDate, task.plannedTime)}
            </Typography.Text>
          </Space>
        </div>

        {goal && <Alert type="info" showIcon message={`关联目标：${goal.title}`} />}

        <Descriptions column={1} size="small" className="detail-action">
          <Descriptions.Item label="启动动作">
            {task.startAction || '尚未设置，允许留空'}
          </Descriptions.Item>
        </Descriptions>

        <div>
          <Typography.Text strong>所在象限</Typography.Text>
          <Select<QuadrantId>
            value={getQuadrant(task)}
            style={{ width: '100%', marginTop: 8 }}
            onChange={value => moveTask(task.id, value)}
            options={Object.entries(quadrantNames).map(([value, label]) => ({
              value: value as QuadrantId,
              label,
            }))}
          />
          <Typography.Paragraph type="secondary" className="field-help">
            {task.manualLocked
              ? '当前为手动归类，时间变化不会覆盖此位置。'
              : '当前跟随任务属性自动归类；更改象限后会锁定。'}
          </Typography.Paragraph>
        </div>

        <Space wrap className="status-actions">
          <Button disabled={task.status === 'doing'} onClick={() => updateTaskStatus(task.id, 'doing')}>
            开始任务
          </Button>
          <Button disabled={task.status === 'completed'} onClick={() => updateTaskStatus(task.id, 'completed')}>
            标记完成
          </Button>
          <Button danger type="text" disabled={task.status === 'abandoned'} onClick={() => updateTaskStatus(task.id, 'abandoned')}>
            放弃
          </Button>
        </Space>
      </Space>
    </Modal>
  );
}
