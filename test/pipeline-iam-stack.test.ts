import { test } from 'node:test';
import * as cdk from 'aws-cdk-lib';
import { Match, Template } from 'aws-cdk-lib/assertions';
import { defaultConfig } from '../lib/config';
import { PipelineIamStack } from '../lib/pipeline-iam-stack';

test('shared deploy role can list tables and access theatre tables', () => {
    const app = new cdk.App();
    const stack = new PipelineIamStack(app, 'Test', {
        config: defaultConfig,
        env: { account: '123456789012', region: 'eu-west-2' },
    });
    const template = Template.fromStack(stack);
    const sharedRoleId = stack.getLogicalId(
        stack.node.findChild('SharedGitHubDeployRole').node.defaultChild as cdk.CfnElement
    );

    template.hasResourceProperties('AWS::IAM::Policy', {
        Roles: Match.arrayWith([{ Ref: sharedRoleId }]),
        PolicyDocument: {
            Statement: Match.arrayWith([
                { Effect: 'Allow', Action: 'dynamodb:ListTables', Resource: '*' },
                {
                    Effect: 'Allow',
                    Action: 'dynamodb:*',
                    Resource: {
                        'Fn::Join': ['', [
                            'arn:',
                            { Ref: 'AWS::Partition' },
                            ':dynamodb:eu-west-2:123456789012:table/blockbuster-theatre-*',
                        ]],
                    },
                },
            ]),
        },
    });
});
