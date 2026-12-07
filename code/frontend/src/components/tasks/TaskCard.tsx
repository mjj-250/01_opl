import { useDraggable } from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';
import { ClockCircleOutlined, LockOutlined, RedoOutlined } from '@ant-design/icons';
import { Button, Tag, Tooltip } from 'antd';
import { useApp } from '../../app/AppContext';
import type { Task } from '../../types';
import { APP_TODAY, formatTaskTime } from '../../utils/format';

export function TaskCard({ task, onOpen }: { task: Task; onOpen: (id: string) => void }) {
  const { modules, restoreTask } = useApp();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: task.id,
    data: { task },
  });
  const module = modules.find(item => item.id === task.moduleId);
  const isToday = task.plannedDate === APP_TODAY;

  return (
    <article
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={`task-card ${isToday ? 'is-today' : ''} ${isDragging ? 'is-dragging' : ''} status-${task.status}`}
      {...listeners}
      {...attributes}
      onClick={() => onOpen(task.id)}
    >
      <div className="task-topline">
        <span className="module-tag" style={{ color: module?.color }}>
          {module?.name ?? '临时事务'}
        </span>
        <div className="task-badges">
          {isToday && <Tag color="processing" className="today-badge">今天</Tag>}
          {task.manualLocked && (
            <Tooltip title="恢复自动归类">
              <Button
                type="text"
                size="small"
                className="lock-button"
                aria-label={`恢复 ${task.name} 自动归类`}
                onPointerDown={event => event.stopPropagation()}
                onClick={event => {
                  event.stopPropagation();
                  restoreTask(task.id);
                }}
                icon={<LockOutlined />}
              />
            </Tooltip>
          )}
        </div>
      </div>
      <h3>{task.name}</h3>
      <p className={`start-action ${!task.startAction ? 'empty' : ''}`}>
        <RedoOutlined />
        <span>{task.startAction || '尚未设置启动动作'}</span>
      </p>
      <footer>
        <span><ClockCircleOutlined /> {formatTaskTime(task.plannedDate, task.plannedTime)}</span>
        {task.status === 'doing' && <Tag color="processing">进行中</Tag>}
        {task.status === 'completed' && <Tag color="success">已完成</Tag>}
      </footer>
    </article>
  );
}
