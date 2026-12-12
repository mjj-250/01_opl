import { useState } from 'react';
import {
  Col,
  Collapse,
  DatePicker,
  Form,
  Input,
  Modal,
  Row,
  Select,
  TimePicker,
  Typography,
} from 'antd';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { useApp } from '../../app/AppContext';
import { APP_TODAY } from '../../utils/format';
import { moduleDefaults } from '../../utils/tasks';

interface TaskFormValues {
  name: string;
  moduleId: string;
  submoduleId?: string;
  plannedDate: Dayjs;
  plannedTime: Dayjs;
  startAction?: string;
  important: boolean;
  urgent: boolean;
}

interface TaskFormProps {
  initialDate?: string;
  initialModuleId?: string;
  initialSubmoduleId?: string;
  lockModule?: boolean;
  onClose: () => void;
}

export function TaskForm({
  initialDate = APP_TODAY,
  initialModuleId = 'temporary',
  initialSubmoduleId,
  lockModule = false,
  onClose,
}: TaskFormProps) {
  const { modules, addTask } = useApp();
  const [form] = Form.useForm<TaskFormValues>();
  const [advancedTouched, setAdvancedTouched] = useState(false);
  const moduleId = Form.useWatch('moduleId', form) ?? initialModuleId;
  const selectedModule = modules.find(module => module.id === moduleId);

  const changeModule = (id: string) => {
    const defaults = moduleDefaults[id] ?? moduleDefaults.temporary;
    form.setFieldsValue({
      submoduleId: undefined,
      startAction: defaults.startAction,
      important: defaults.important,
    });
  };

  const submit = (values: TaskFormValues) => {
    addTask({
      name: values.name.trim(),
      moduleId: values.moduleId,
      submoduleId: values.submoduleId || undefined,
      startAction: values.startAction?.trim() ?? '',
      plannedDate: values.plannedDate.format('YYYY-MM-DD'),
      plannedTime: values.plannedTime.format('HH:mm'),
      important: values.important,
      urgent: values.urgent,
      manualLocked: advancedTouched,
    });
    onClose();
  };

  return (
    <Modal
      open
      title={lockModule ? '新增生活安排' : '新增临时任务'}
      okText={lockModule ? '加入生活日历' : '加入四象限'}
      cancelText="取消"
      onCancel={onClose}
      onOk={() => form.submit()}
      width={680}
      destroyOnHidden
    >
      <Typography.Paragraph type="secondary" className="form-intro">
        {lockModule ? '安排日期和时间后，事项会同步进入全局日历。' : '先记录最少信息，高级规划属性可按需调整。'}
      </Typography.Paragraph>
      <Form
        form={form}
        layout="vertical"
        onFinish={submit}
        preserve={false}
        initialValues={{
          name: '',
          moduleId: initialModuleId,
          submoduleId: initialSubmoduleId,
          plannedDate: dayjs(initialDate),
          plannedTime: dayjs().hour(19).minute(0).second(0).millisecond(0),
          startAction: '',
          important: false,
          urgent: initialDate === APP_TODAY,
        }}
      >
        <Form.Item
          name="name"
          label="任务名称"
          rules={[{ required: true, whitespace: true, message: '请输入任务名称' }]}
        >
          <Input autoFocus maxLength={60} showCount placeholder="例如：整理桌面" />
        </Form.Item>

        <Row gutter={14}>
          <Col xs={24} sm={12}>
            <Form.Item name="moduleId" label="所属模块">
              <Select
                disabled={lockModule}
                onChange={changeModule}
                options={[
                  { value: 'temporary', label: '临时事务' },
                  ...modules.map(module => ({ value: module.id, label: module.name })),
                ]}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="submoduleId" label="子模块">
              <Select
                allowClear
                placeholder="不指定"
                disabled={!selectedModule}
                options={selectedModule?.submodules.map(submodule => ({
                  value: submodule.id,
                  label: submodule.name,
                })) ?? []}
              />
            </Form.Item>
          </Col>
        </Row>

        <Row gutter={14}>
          <Col xs={24} sm={12}>
            <Form.Item name="plannedDate" label="计划日期" rules={[{ required: true }]}>
              <DatePicker
                style={{ width: '100%' }}
                onChange={date => {
                  if (!advancedTouched && date) {
                    form.setFieldValue('urgent', date.format('YYYY-MM-DD') === APP_TODAY);
                  }
                }}
              />
            </Form.Item>
          </Col>
          <Col xs={24} sm={12}>
            <Form.Item name="plannedTime" label="计划时间" rules={[{ required: true }]}>
              <TimePicker format="HH:mm" style={{ width: '100%' }} />
            </Form.Item>
          </Col>
        </Row>

        <Form.Item name="startAction" label="启动动作（可留空）">
          <Input placeholder="例如：先走到书桌前" />
        </Form.Item>

        <Collapse
          ghost
          className="advanced-fields"
          items={[{
            key: 'advanced',
            label: '高级选项：重要与紧急程度',
            children: (
              <>
                <Row gutter={14}>
                  <Col xs={24} sm={12}>
                    <Form.Item name="important" label="重要程度">
                      <Select
                        onChange={() => setAdvancedTouched(true)}
                        options={[{ value: true, label: '重要' }, { value: false, label: '不重要' }]}
                      />
                    </Form.Item>
                  </Col>
                  <Col xs={24} sm={12}>
                    <Form.Item name="urgent" label="紧急程度">
                      <Select
                        onChange={() => setAdvancedTouched(true)}
                        options={[{ value: true, label: '紧急' }, { value: false, label: '不紧急' }]}
                      />
                    </Form.Item>
                  </Col>
                </Row>
                <Typography.Paragraph type="secondary" className="field-help">
                  只有实际修改高级属性才锁定象限。
                </Typography.Paragraph>
              </>
            ),
          }]}
        />
      </Form>
    </Modal>
  );
}
