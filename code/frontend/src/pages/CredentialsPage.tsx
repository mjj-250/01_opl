import { KeyOutlined, LockOutlined, SafetyCertificateOutlined, SafetyOutlined } from '@ant-design/icons';
import { Card, Col, Row, Tag, Typography } from 'antd';

const principles = [
  { icon: <SafetyOutlined />, title: '当前不保存密码', description: '避免在原型阶段引入敏感信息' },
  { icon: <LockOutlined />, title: '独立模块边界', description: '不与任务、财务或文档数据耦合' },
  { icon: <SafetyCertificateOutlined />, title: '实现前重新确认', description: '安全设计通过后再开放录入' },
];

export function CredentialsPage() {
  return (
    <>
      <header className="page-heading">
        <div>
          <span className="eyebrow">DEFERRED MODULE</span>
          <Typography.Title level={1}>账密模块，先留一个安全的壳。</Typography.Title>
          <Typography.Paragraph type="secondary">
            按照本轮流程，暂不保存完整密码，也不提前决定加密方案。
          </Typography.Paragraph>
        </div>
      </header>

      <Card className="credentials-placeholder">
        <div className="placeholder-illustration">
          <KeyOutlined />
          <span><LockOutlined /></span>
        </div>
        <Tag>占位页面</Tag>
        <Typography.Title level={2}>在功能确认前，不收集真实账密。</Typography.Title>
        <Typography.Paragraph type="secondary" className="credentials-intro">
          后续如果启用，会单独确认保存范围、主密码、加密、显示与复制验证、导入导出和本地安全边界。
        </Typography.Paragraph>
        <Row gutter={[12, 12]} className="security-principles">
          {principles.map(item => (
            <Col xs={24} md={8} key={item.title}>
              <div>
                <span className="principle-icon">{item.icon}</span>
                <span>
                  <strong>{item.title}</strong>
                  <small>{item.description}</small>
                </span>
              </div>
            </Col>
          ))}
        </Row>
      </Card>
    </>
  );
}
