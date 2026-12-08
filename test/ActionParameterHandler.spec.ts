import { ActionParameterHandler } from '../src/ActionParameterHandler';
import { ActionMetadata, ControllerMetadata, ExpressDriver, ParamMetadata } from '../src';
import { ActionMetadataArgs } from '../src/metadata/args/ActionMetadataArgs';
import { ControllerMetadataArgs } from '../src/metadata/args/ControllerMetadataArgs';
import { ParamType } from '../src/metadata/types/ParamType';

describe('ActionParameterHandler', () => {
  const buildParamMetadata = (
    name: string = 'id',
    type: ParamType = 'param',
    isRequired: boolean = false
  ): ParamMetadata => {
    const controllerMetadataArgs: ControllerMetadataArgs = {
      target: function () {},
      route: '',
      type: 'json',
      options: {},
    };
    const controllerMetadata = new ControllerMetadata(controllerMetadataArgs);
    const args: ActionMetadataArgs = {
      route: '',
      method: 'getProduct',
      options: {},
      target: function () {},
      type: 'get',
      appendParams: undefined,
    };
    const actionMetadata = new ActionMetadata(controllerMetadata, args, {});

    return {
      type,
      name,
      targetName: 'product',
      isTargetObject: true,
      actionMetadata,
      target: () => {},
      method: 'getProduct',
      object: 'getProduct',
      extraOptions: undefined,
      index: 0,
      parse: undefined,
      required: isRequired,
      transform: function (action, value) {
        return value;
      },
      classTransform: undefined,
      validate: undefined,
      targetType: function () {},
    };
  };
  const driver = new ExpressDriver();
  const actionParameterHandler = new ActionParameterHandler(driver);

  describe('positive', () => {
    it('handle - should process string parameters', async () => {
      const param = buildParamMetadata('uuid');
      const action = {
        request: {
          params: {
            uuid: '0b5ec98f-e26d-4414-b798-dcd35a5ef859',
          },
        },
        response: {},
      };

      const processedValue = await actionParameterHandler.handle(action, param);

      expect(processedValue).toBe(action.request.params.uuid);
    });

    it('handle - should process string parameters, returns empty if a given string is empty', async () => {
      const param = buildParamMetadata('uuid');
      const action = {
        request: {
          params: {
            uuid: '',
          },
        },
        response: {},
      };

      const processedValue = await actionParameterHandler.handle(action, param);

      expect(processedValue).toBe(action.request.params.uuid);
    });

    it('handle - should process number parameters', async () => {
      const param = buildParamMetadata('id');
      const action = {
        request: {
          params: {
            id: 10000,
          },
        },
        response: {},
      };

      const processedValue = await actionParameterHandler.handle(action, param);

      expect(processedValue).toBe(action.request.params.id);
    });

    it('handle - undefined on empty object provided', async () => {
      const param = buildParamMetadata();
      const action = {
        request: {
          params: {},
        },
        response: {},
      };

      const processedValue = await actionParameterHandler.handle(action, param);

      expect(processedValue).toBe(undefined);
    });

    it('handle - null provided', async () => {
      const param = buildParamMetadata('id', 'param', true);
      const action = {
        request: {
          params: {
            id: null,
          },
        },
        response: {},
      };

      await expect(actionParameterHandler.handle(action, param)).rejects.toMatchObject({
        name: 'ParamRequiredError',
        message: 'Parameter "id" is required for request on undefined undefined',
      });
    });
  });
  describe('negative', () => {
    it('handle - throws error if the parameter is required', async () => {
      const param = buildParamMetadata('uuid', 'param', true);
      const action = {
        request: {},
        response: {},
      };
      let error;

      try {
        await actionParameterHandler.handle(action, param);
      } catch (e) {
        error = e;
      }

      expect(error.toString()).toContain('TypeError: Cannot read');
      expect(error.toString()).toContain("'uuid'");
    });

    it('handle - throws error if the parameter is required, type file provided', async () => {
      const param = buildParamMetadata('uuid', 'file', true);
      const action = {
        request: {},
        response: {},
      };
      let error;

      try {
        await actionParameterHandler.handle(action, param);
      } catch (e) {
        error = e;
      }

      expect(error.httpCode).toBe(400);
      expect(error.name).toBe('ParamRequiredError');
      expect(error.message).toBe('Uploaded file "uuid" is required for request on undefined undefined');
    });
  });
});
