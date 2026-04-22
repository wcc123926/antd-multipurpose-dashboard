import {
  Badge,
  Button,
  Card as AntdCard,
  CardProps,
  Dropdown,
  Flex,
  List,
  MenuProps,
  Space,
  Tag,
  Tooltip,
  Typography,
} from 'antd';
import { Tasks } from '../../../../types';
import {
  CalendarOutlined,
  FlagOutlined,
  MoreOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { Card, DataState, UserAvatar } from '../../../index';
import {
  getTaskPriorityLabel,
  getTaskStatusLabel,
  getTaskStatusBadge,
  getTaskCategoryLabel,
  getTaskColorName,
} from '../../../../utils';

import './styles.css';

type Props = {
  data?: Tasks[];
  loading?: boolean;
  error?: any;
  onRetry?: () => void;
  onViewTask?: (task: Tasks) => void;
  onEditTask?: (task: Tasks) => void;
  onDeleteTask?: (task: Tasks) => void;
  onCompleteTask?: (task: Tasks) => void;
  onViewAll?: () => void;
  title?: string;
  isFiltered?: boolean;
  onClearFilter?: () => void;
  originalTotal?: number;
} & CardProps;

export const TasksListCard = ({
  data,
  error,
  loading,
  onRetry,
  onViewTask,
  onEditTask,
  onDeleteTask,
  onCompleteTask,
  onViewAll,
  title = '任务列表',
  isFiltered = false,
  onClearFilter,
  originalTotal,
  ...others
}: Props) => {
  const getTaskMenuItems = (task: Tasks): MenuProps['items'] => [
    {
      key: 'view',
      icon: <EyeOutlined />,
      label: '查看详情',
      onClick: () => onViewTask?.(task),
    },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: '编辑任务',
      onClick: () => onEditTask?.(task),
    },
    {
      key: 'complete',
      icon: <CheckCircleOutlined />,
      label: '标记完成',
      onClick: () => onCompleteTask?.(task),
      disabled: task.status === 2,
    },
    {
      type: 'divider',
    },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: '删除任务',
      danger: true,
      onClick: () => onDeleteTask?.(task),
    },
  ];

  const getState = (): 'loading' | 'error' | 'empty' | 'success' => {
    if (loading) return 'loading';
    if (error) return 'error';
    if (!data || data.length === 0) return 'empty';
    return 'success';
  };

  const renderTaskCard = (item: Tasks) => {
    const isOverdue = new Date(item.due_date) < new Date() && item.status !== 2;
    
    return (
      <List.Item key={item.id} style={{ height: '100%' }}>
        <AntdCard
          hoverable
          bordered
          type="inner"
          style={{ 
            height: '100%',
            borderLeft: `4px solid ${getTaskColorName(item.color) === 'red' ? '#ff4d4f' : 
                           getTaskColorName(item.color) === 'green' ? '#52c41a' : '#1890ff'}`,
          }}
        >
          <Flex vertical gap="middle" style={{ height: '100%' }}>
            <Flex justify="space-between" align="flex-start">
              <Flex vertical gap="small" style={{ flex: 1, minWidth: 0 }}>
                <Typography.Text 
                  strong 
                  className="text-capitalize"
                  style={{ 
                    fontSize: 14,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    textDecoration: item.status === 2 ? 'line-through' : 'none',
                    color: item.status === 2 ? '#8c8c8c' : 'inherit',
                  }}
                >
                  {item.name}
                </Typography.Text>
                <Typography.Text 
                  type="secondary" 
                  style={{ 
                    fontSize: 12,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {item.description || '暂无描述'}
                </Typography.Text>
              </Flex>
              <Dropdown 
                menu={{ items: getTaskMenuItems(item) }}
                placement="bottomRight"
                trigger={['click']}
              >
                <Button 
                  type="text" 
                  icon={<MoreOutlined />} 
                  size="small"
                  style={{ padding: '4px 8px' }}
                />
              </Dropdown>
            </Flex>

            <Flex justify="space-between" align="center" wrap="wrap" gap="small">
              <Tag 
                icon={<FlagOutlined />}
                color={getTaskColorName(item.color)}
                style={{ 
                  textTransform: 'capitalize',
                  margin: 0,
                  fontSize: 12,
                }}
              >
                {getTaskPriorityLabel(item.priority)}
              </Tag>
              <Badge
                className="text-capitalize"
                status={getTaskStatusBadge(item.status)}
                text={getTaskStatusLabel(item.status)}
                style={{ fontSize: 12 }}
              />
            </Flex>

            <Flex justify="space-between" align="center" wrap="wrap" gap="small">
              <Space size="small">
                <Tag style={{ margin: 0, fontSize: 11 }}>
                  {getTaskCategoryLabel(item.category)}
                </Tag>
              </Space>
            </Flex>

            <Flex justify="space-between" align="center" style={{ marginTop: 'auto' }}>
              <Space size="small">
                <CalendarOutlined style={{ color: isOverdue ? '#ff4d4f' : '#8c8c8c' }} />
                <Typography.Text 
                  style={{ 
                    fontSize: 12, 
                    color: isOverdue ? '#ff4d4f' : '#8c8c8c',
                    fontWeight: isOverdue ? 500 : 400,
                  }}
                >
                  {isOverdue ? '已逾期: ' : '截止: '}{item.due_date}
                </Typography.Text>
              </Space>
              <Tooltip title={`分配给: ${item.assigned_to}`}>
                <UserAvatar fullName={item.assigned_to} size="small" />
              </Tooltip>
            </Flex>
          </Flex>
        </AntdCard>
      </List.Item>
    );
  };

  const renderContent = () => {
    const state = getState();
    
    const getEmptyText = () => {
      if (isFiltered) {
        return '筛选后暂无任务';
      }
      return '暂无任务';
    };

    const getEmptyDescription = () => {
      if (isFiltered) {
        return (
          <Flex vertical gap="small" align="center">
            <Text type="secondary" style={{ fontSize: 12 }}>
              当前筛选条件下没有找到匹配的任务
            </Text>
            {originalTotal !== undefined && originalTotal > 0 && (
              <Text type="secondary" style={{ fontSize: 12 }}>
                （系统中共有 {originalTotal} 个任务）
              </Text>
            )}
            {onClearFilter && (
              <Button 
                type="primary" 
                size="small" 
                style={{ marginTop: 8 }}
                onClick={onClearFilter}
              >
                清除筛选条件
              </Button>
            )}
          </Flex>
        );
      }
      return '当前没有待处理的任务，您可以创建新任务';
    };

    return (
      <DataState
        state={state}
        loadingText="正在加载任务数据..."
        emptyText={getEmptyText()}
        emptyDescription={getEmptyDescription()}
        errorTitle="任务加载失败"
        errorDescription={error?.toString() || '无法获取任务列表，请检查网络连接后重试'}
        onRetry={onRetry}
      >
        <List
          grid={{
            gutter: [16, 16],
            xs: 1,
            sm: 1,
            md: 2,
            lg: 2,
            xl: 3,
            xxl: 3,
          }}
          pagination={{
            onChange: (page) => {
              console.log('页码变化:', page);
            },
            pageSize: 6,
            align: 'center',
            showSizeChanger: false,
            showQuickJumper: false,
            size: 'small',
            locale: {
              items_per_page: '条/页',
              jump_to: '跳至',
              jump_to_confirm: '确定',
              page: '页',
              prev_page: '上一页',
              next_page: '下一页',
              before_page: '页',
              after_page: '页',
            },
          }}
          dataSource={data}
          renderItem={renderTaskCard}
          style={{ minHeight: 200 }}
        />
      </DataState>
    );
  };

  return (
    <Card
      title={
        <Flex align="center" gap="small">
          <Typography.Text strong style={{ fontSize: 16 }}>
            {title}
          </Typography.Text>
          {data && data.length > 0 && (
            <Tag color="blue" style={{ margin: 0, fontSize: 12 }}>
              共 {data.length} 条
            </Tag>
          )}
        </Flex>
      }
      extra={
        <Space size="small">
          {onRetry && (
            <Tooltip title="刷新数据">
              <Button 
                type="text" 
                icon={<span style={{ fontSize: 16 }}>🔄</span>}
                onClick={onRetry}
                loading={loading}
              />
            </Tooltip>
          )}
          {onViewAll && (
            <Button type="primary" size="small" onClick={onViewAll}>
              查看全部
            </Button>
          )}
        </Space>
      }
      className="tasks-list-card card"
      {...others}
    >
      {renderContent()}
    </Card>
  );
};
