import React, { Component } from "react";
import Modal from "../../components/Modal/Modal";
import Aux from "../Auxiliary/Auxiliary";

const errorHandler = (WrappedComponent, axios) => {
  return class extends Component {
    constructor(props) {
      super(props);
      this.state = {
        error: null,
      };
      // Attach before the wrapped component mounts so errors from its
      // componentDidMount requests are caught too.
      this.attachInterceptors();
    }

    componentDidMount() {
      this.mounted = true;
      // React StrictMode simulates unmount/remount in development, so
      // re-attach if componentWillUnmount removed the interceptors.
      this.attachInterceptors();
    }

    componentWillUnmount() {
      this.mounted = false;
      this.detachInterceptors();
    }

    attachInterceptors() {
      if (this.reqInterceptor != null) {
        return;
      }
      this.reqInterceptor = axios.interceptors.request.use((req) => {
        if (this.mounted && this.state.error) {
          this.setState({ error: null });
        }
        return req;
      });
      this.resInterceptor = axios.interceptors.response.use(
        (res) => res,
        (error) => {
          if (!this.mounted) {
            // Instance was discarded (e.g. StrictMode double construction):
            // let the error through to the instance that is mounted.
            return Promise.reject(error);
          }
          this.setState({ error: error });
        }
      );
    }

    detachInterceptors() {
      if (this.reqInterceptor == null) {
        return;
      }
      axios.interceptors.request.eject(this.reqInterceptor);
      axios.interceptors.response.eject(this.resInterceptor);
      this.reqInterceptor = null;
      this.resInterceptor = null;
    }

    hideErrorModal = () => {
      this.setState({ error: null });
    };
    render() {
      return (
        <Aux>
          <Modal show={this.state.error} hide={this.hideErrorModal}>
            <div>{this.state.error ? this.state.error.message : null}</div>
          </Modal>
          <WrappedComponent {...this.props} />
        </Aux>
      );
    }
  };
};

export default errorHandler;
